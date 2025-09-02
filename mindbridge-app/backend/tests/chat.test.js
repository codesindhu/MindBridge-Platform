const request = require('supertest');
const mongoose = require('mongoose');
const { app } = require('../server');
const User = require('../models/User');
const Chat = require('../models/Chat');

// Test database connection
const MONGODB_URI = process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/mindbridge_test';

describe('Chat Routes', () => {
  let authToken;
  let user;
  let secondAuthToken;
  let secondUser;

  beforeAll(async () => {
    // Connect to test database
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
  });

  afterAll(async () => {
    // Clean up and close connection
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    // Clear collections before each test
    await User.deleteMany({});
    await Chat.deleteMany({});

    // Create first test user
    const userData = {
      username: 'testuser1',
      email: 'test1@example.com',
      password: 'TestPassword123'
    };

    const registerResponse = await request(app)
      .post('/api/auth/register')
      .send(userData);

    authToken = registerResponse.body.data.token;
    user = await User.findOne({ email: userData.email });

    // Create second test user
    const secondUserData = {
      username: 'testuser2',
      email: 'test2@example.com',
      password: 'TestPassword123'
    };

    const secondRegisterResponse = await request(app)
      .post('/api/auth/register')
      .send(secondUserData);

    secondAuthToken = secondRegisterResponse.body.data.token;
    secondUser = await User.findOne({ email: secondUserData.email });
  });

  describe('POST /api/chat/join', () => {
    it('should create a new chat room successfully', async () => {
      const response = await request(app)
        .post('/api/chat/join')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          topic: 'anxiety',
          type: 'peer_to_peer'
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Chat room created successfully');
      expect(response.body.data.chat.roomId).toBeDefined();
      expect(response.body.data.chat.topic).toBe('anxiety');
      expect(response.body.data.chat.participants).toHaveLength(1);

      // Verify chat was created in database
      const chat = await Chat.findOne({ roomId: response.body.data.chat.roomId });
      expect(chat).toBeTruthy();
      expect(chat.participants[0].userId.toString()).toBe(user._id.toString());
    });

    it('should join existing available room', async () => {
      // First user creates a room
      const firstResponse = await request(app)
        .post('/api/chat/join')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ topic: 'anxiety' });

      // Second user joins the same room
      const secondResponse = await request(app)
        .post('/api/chat/join')
        .set('Authorization', `Bearer ${secondAuthToken}`)
        .send({ topic: 'anxiety' })
        .expect(200);

      expect(secondResponse.body.data.chat.roomId).toBe(firstResponse.body.data.chat.roomId);
      expect(secondResponse.body.data.chat.participants).toHaveLength(2);
    });

    it('should reject joining with invalid topic', async () => {
      const response = await request(app)
        .post('/api/chat/join')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ topic: 'invalid-topic' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Validation failed');
    });

    it('should reject unauthorized access', async () => {
      const response = await request(app)
        .post('/api/chat/join')
        .send({ topic: 'anxiety' })
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/chat/:roomId/message', () => {
    let roomId;

    beforeEach(async () => {
      // Create a chat room for testing messages
      const chatResponse = await request(app)
        .post('/api/chat/join')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ topic: 'anxiety' });

      roomId = chatResponse.body.data.chat.roomId;

      // Add second user to the chat
      await request(app)
        .post('/api/chat/join')
        .set('Authorization', `Bearer ${secondAuthToken}`)
        .send({ topic: 'anxiety' });
    });

    it('should send message successfully', async () => {
      const messageContent = 'Hello, this is a test message';

      const response = await request(app)
        .post(`/api/chat/${roomId}/message`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          content: messageContent,
          type: 'text'
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Message sent successfully');
      expect(response.body.data.message.content).toBe(messageContent);
      expect(response.body.data.message.sender.id).toBe(user._id.toString());

      // Verify message was saved in database
      const chat = await Chat.findOne({ roomId });
      expect(chat.messages).toHaveLength(1);
      expect(chat.messages[0].content).toBe(messageContent);
      expect(chat.analytics.totalMessages).toBe(1);
    });

    it('should detect crisis in message', async () => {
      const crisisMessage = 'I want to kill myself, I cannot take it anymore';

      const response = await request(app)
        .post(`/api/chat/${roomId}/message`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          content: crisisMessage,
          type: 'text'
        })
        .expect(200);

      expect(response.body.data.roomStatus.crisisAlerted).toBe(true);

      // Verify crisis was detected in database
      const chat = await Chat.findOne({ roomId });
      const lastMessage = chat.messages[chat.messages.length - 1];
      expect(lastMessage.sentiment.isCrisis).toBe(true);
      expect(chat.priority).toBe('critical');
      expect(chat.crisis.hasActiveCrisis).toBe(true);
    });

    it('should reject empty message', async () => {
      const response = await request(app)
        .post(`/api/chat/${roomId}/message`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          content: '',
          type: 'text'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe('Validation failed');
    });

    it('should reject message that is too long', async () => {
      const longMessage = 'a'.repeat(2001); // Exceeds MAX_MESSAGE_LENGTH

      const response = await request(app)
        .post(`/api/chat/${roomId}/message`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          content: longMessage,
          type: 'text'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should reject message from non-participant', async () => {
      // Create another user who is not in the chat
      const thirdUserData = {
        username: 'testuser3',
        email: 'test3@example.com',
        password: 'TestPassword123'
      };

      const thirdUserResponse = await request(app)
        .post('/api/auth/register')
        .send(thirdUserData);

      const response = await request(app)
        .post(`/api/chat/${roomId}/message`)
        .set('Authorization', `Bearer ${thirdUserResponse.body.data.token}`)
        .send({
          content: 'This should fail',
          type: 'text'
        })
        .expect(403);

      expect(response.body.success).toBe(false);
    });

    it('should handle system messages', async () => {
      // Manually create a system message (this would typically be done by the system)
      const chat = await Chat.findOne({ roomId });
      await chat.addMessage(null, 'User joined the conversation', 'system');

      const updatedChat = await Chat.findOne({ roomId });
      const systemMessage = updatedChat.messages.find(msg => msg.type === 'system');
      
      expect(systemMessage).toBeTruthy();
      expect(systemMessage.senderId).toBeNull();
      expect(systemMessage.content).toBe('User joined the conversation');
    });
  });

  describe('GET /api/chat/:roomId/messages', () => {
    let roomId;

    beforeEach(async () => {
      // Create a chat room and add some messages
      const chatResponse = await request(app)
        .post('/api/chat/join')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ topic: 'anxiety' });

      roomId = chatResponse.body.data.chat.roomId;

      // Add second user
      await request(app)
        .post('/api/chat/join')
        .set('Authorization', `Bearer ${secondAuthToken}`)
        .send({ topic: 'anxiety' });

      // Send some test messages
      await request(app)
        .post(`/api/chat/${roomId}/message`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ content: 'First message', type: 'text' });

      await request(app)
        .post(`/api/chat/${roomId}/message`)
        .set('Authorization', `Bearer ${secondAuthToken}`)
        .send({ content: 'Second message', type: 'text' });
    });

    it('should retrieve chat messages successfully', async () => {
      const response = await request(app)
        .get(`/api/chat/${roomId}/messages`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.messages).toHaveLength(2);
      expect(response.body.data.messages[0].content).toBe('First message');
      expect(response.body.data.messages[1].content).toBe('Second message');
      expect(response.body.data.chatInfo.roomId).toBe(roomId);
    });

    it('should handle pagination', async () => {
      // Add more messages
      for (let i = 0; i < 60; i++) {
        await request(app)
          .post(`/api/chat/${roomId}/message`)
          .set('Authorization', `Bearer ${authToken}`)
          .send({ content: `Message ${i}`, type: 'text' });
      }

      const response = await request(app)
        .get(`/api/chat/${roomId}/messages?page=1&limit=10`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.data.messages).toHaveLength(10);
      expect(response.body.data.pagination.currentPage).toBe(1);
      expect(response.body.data.pagination.hasNextPage).toBe(true);
    });

    it('should reject access for non-participants', async () => {
      // Create another user
      const thirdUserData = {
        username: 'testuser3',
        email: 'test3@example.com',
        password: 'TestPassword123'
      };

      const thirdUserResponse = await request(app)
        .post('/api/auth/register')
        .send(thirdUserData);

      const response = await request(app)
        .get(`/api/chat/${roomId}/messages`)
        .set('Authorization', `Bearer ${thirdUserResponse.body.data.token}`)
        .expect(403);

      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/chat/:roomId/leave', () => {
    let roomId;

    beforeEach(async () => {
      // Create a chat room with both users
      const chatResponse = await request(app)
        .post('/api/chat/join')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ topic: 'anxiety' });

      roomId = chatResponse.body.data.chat.roomId;

      await request(app)
        .post('/api/chat/join')
        .set('Authorization', `Bearer ${secondAuthToken}`)
        .send({ topic: 'anxiety' });
    });

    it('should leave chat room successfully', async () => {
      const response = await request(app)
        .post(`/api/chat/${roomId}/leave`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe('Left chat room successfully');

      // Verify user was marked as inactive in database
      const chat = await Chat.findOne({ roomId });
      const participant = chat.participants.find(p => p.userId.toString() === user._id.toString());
      expect(participant.isActive).toBe(false);
      expect(participant.leftAt).toBeTruthy();
    });

    it('should close chat when all participants leave', async () => {
      // First user leaves
      await request(app)
        .post(`/api/chat/${roomId}/leave`)
        .set('Authorization', `Bearer ${authToken}`);

      // Second user leaves
      await request(app)
        .post(`/api/chat/${roomId}/leave`)
        .set('Authorization', `Bearer ${secondAuthToken}`);

      // Verify chat is closed
      const chat = await Chat.findOne({ roomId });
      expect(chat.status).toBe('closed');
      expect(chat.metadata.closedReason).toBe('All participants left');
    });
  });

  describe('GET /api/chat/my-chats', () => {
    beforeEach(async () => {
      // Create multiple chats for testing
      await request(app)
        .post('/api/chat/join')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ topic: 'anxiety' });

      await request(app)
        .post('/api/chat/join')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ topic: 'depression' });
    });

    it('should retrieve user chats successfully', async () => {
      const response = await request(app)
        .get('/api/chat/my-chats')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.chats).toHaveLength(2);
      expect(response.body.data.totalCount).toBe(2);

      const topics = response.body.data.chats.map(chat => chat.topic);
      expect(topics).toContain('anxiety');
      expect(topics).toContain('depression');
    });

    it('should filter chats by status', async () => {
      // Close one chat
      const chats = await Chat.find({ 'participants.userId': user._id });
      const firstChat = chats[0];
      firstChat.status = 'closed';
      await firstChat.save();

      const response = await request(app)
        .get('/api/chat/my-chats?status=active')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.data.chats).toHaveLength(1);
      expect(response.body.data.chats[0].status).toBe('active');
    });
  });
});
