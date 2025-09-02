const nodemailer = require('nodemailer');
const logger = require('../utils/logger');

class EmailService {
  constructor() {
    this.transporter = null;
    this.templates = new Map();
    this.initializeTransporter();
    this.loadTemplates();
  }

  /**
   * Initialize email transporter
   */
  initializeTransporter() {
    try {
      // Development/Testing: Use Ethereal Email or Gmail
      if (process.env.NODE_ENV === 'development') {
        this.transporter = nodemailer.createTransporter({
          host: 'smtp.ethereal.email',
          port: 587,
          auth: {
            user: process.env.EMAIL_USER || 'ethereal.user@ethereal.email',
            pass: process.env.EMAIL_PASS || 'ethereal.pass'
          }
        });
      } else {
        // Production: Use a proper email service (SendGrid, Amazon SES, etc.)
        this.transporter = nodemailer.createTransporter({
          service: 'gmail', // or your preferred service
          auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
          }
        });
      }

      // Verify connection
      this.transporter.verify((error, success) => {
        if (error) {
          logger.error('Email transporter verification failed:', error);
        } else {
          logger.info('Email transporter ready');
        }
      });

    } catch (error) {
      logger.error('Error initializing email transporter:', error);
    }
  }

  /**
   * Load email templates
   */
  loadTemplates() {
    // Welcome email template
    this.templates.set('welcome', {
      subject: 'Welcome to MindBridge - Your Mental Health Journey Begins',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center;">
            <h1 style="color: white; margin: 0;">Welcome to MindBridge</h1>
            <p style="color: #f0f0f0; margin: 10px 0 0 0;">Your safe space for mental health support</p>
          </div>
          
          <div style="padding: 30px; background: #ffffff;">
            <p>Hello {{username}},</p>
            
            <p>Welcome to the MindBridge community! We're thrilled to have you join our supportive network of peers who understand your journey.</p>
            
            <h3>What's Next?</h3>
            <ul>
              <li>Complete your profile to find better matches</li>
              <li>Explore the platform and familiarize yourself with our features</li>
              <li>Start your first mood check-in to track your wellness</li>
              <li>Connect with peer supporters who share your interests</li>
            </ul>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="{{dashboardUrl}}" style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">Get Started</a>
            </div>
            
            <p>Remember, you're not alone in this journey. Our community is here to support you every step of the way.</p>
            
            <p>If you have any questions, feel free to reach out to our support team.</p>
            
            <p>Take care,<br>The MindBridge Team</p>
          </div>
          
          <div style="background: #f8f9fa; padding: 20px; text-align: center; color: #666;">
            <p style="margin: 0; font-size: 14px;">
              You received this email because you created an account on MindBridge.
            </p>
          </div>
        </div>
      `
    });

    // Crisis alert template
    this.templates.set('crisis_alert', {
      subject: '🚨 URGENT: Crisis Alert - Immediate Attention Required',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #dc3545; padding: 20px; text-align: center;">
            <h1 style="color: white; margin: 0;">🚨 CRISIS ALERT</h1>
            <p style="color: white; margin: 10px 0 0 0; font-weight: bold;">IMMEDIATE ATTENTION REQUIRED</p>
          </div>
          
          <div style="padding: 30px; background: #ffffff; border-left: 5px solid #dc3545;">
            <h2 style="color: #dc3545; margin-top: 0;">Crisis Detected</h2>
            
            <div style="background: #f8d7da; padding: 15px; border-radius: 5px; margin: 20px 0;">
              <p><strong>Alert ID:</strong> {{alertId}}</p>
              <p><strong>Severity:</strong> <span style="text-transform: uppercase; font-weight: bold; color: #721c24;">{{severity}}</span></p>
              <p><strong>Room ID:</strong> {{roomId}}</p>
              <p><strong>Crisis Score:</strong> {{crisisScore}}</p>
              <p><strong>Time:</strong> {{timestamp}}</p>
            </div>
            
            <h3>Indicators Detected:</h3>
            <p style="background: #fff3cd; padding: 10px; border-radius: 3px;">{{indicators}}</p>
            
            <h3>Message Preview:</h3>
            <p style="font-style: italic; background: #e2e3e5; padding: 10px; border-radius: 3px;">"{{messagePreview}}..."</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="{{dashboardUrl}}" style="background: #dc3545; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">RESPOND IMMEDIATELY</a>
            </div>
            
            <div style="background: #d1ecf1; padding: 15px; border-radius: 5px;">
              <h4 style="margin-top: 0; color: #0c5460;">Response Protocol:</h4>
              <ol style="margin: 0;">
                <li>Access the crisis dashboard immediately</li>
                <li>Review the full conversation context</li>
                <li>Initiate direct contact with the user</li>
                <li>Follow crisis intervention procedures</li>
                <li>Document all actions taken</li>
              </ol>
            </div>
          </div>
        </div>
      `
    });

    // General notification template
    this.templates.set('notification', {
      subject: '{{title}} - MindBridge',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 24px;">{{title}}</h1>
          </div>
          
          <div style="padding: 30px; background: #ffffff;">
            <p>Hello {{username}},</p>
            
            <p>{{message}}</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="{{actionUrl}}" style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">Take Action</a>
            </div>
            
            <p>Best regards,<br>The MindBridge Team</p>
          </div>
          
          <div style="background: #f8f9fa; padding: 15px; text-align: center; color: #666; font-size: 14px;">
            <p style="margin: 0;">
              You're receiving this because you're subscribed to MindBridge notifications.
            </p>
          </div>
        </div>
      `
    });

    // Password reset template
    this.templates.set('password_reset', {
      subject: 'Reset Your MindBridge Password',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #667eea; padding: 20px; text-align: center;">
            <h1 style="color: white; margin: 0;">Password Reset Request</h1>
          </div>
          
          <div style="padding: 30px; background: #ffffff;">
            <p>Hello {{username}},</p>
            
            <p>We received a request to reset your password for your MindBridge account.</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="{{resetUrl}}" style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">Reset Password</a>
            </div>
            
            <p>This link will expire in 1 hour for security reasons.</p>
            
            <p>If you didn't request this password reset, please ignore this email or contact our support team if you have concerns.</p>
            
            <p>Stay safe,<br>The MindBridge Team</p>
          </div>
        </div>
      `
    });

    // Weekly summary template
    this.templates.set('weekly_summary', {
      subject: 'Your Weekly MindBridge Summary',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; text-align: center;">
            <h1 style="color: white; margin: 0;">Your Weekly Summary</h1>
            <p style="color: #f0f0f0; margin: 5px 0 0 0;">{{weekRange}}</p>
          </div>
          
          <div style="padding: 30px; background: #ffffff;">
            <p>Hello {{username}},</p>
            
            <p>Here's a summary of your mental health journey this week:</p>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 30px 0;">
              <div style="background: #e7f3ff; padding: 20px; border-radius: 8px; text-align: center;">
                <h3 style="margin: 0; color: #0066cc;">{{supportSessions}}</h3>
                <p style="margin: 5px 0 0 0; color: #666;">Support Sessions</p>
              </div>
              
              <div style="background: #f0f9ff; padding: 20px; border-radius: 8px; text-align: center;">
                <h3 style="margin: 0; color: #667eea;">{{moodEntries}}</h3>
                <p style="margin: 5px 0 0 0; color: #666;">Mood Entries</p>
              </div>
            </div>
            
            <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="margin: 0 0 15px 0;">Mood Trend</h3>
              <p style="margin: 0;"><strong>Average Mood:</strong> {{averageMood}}/10</p>
              <p style="margin: 5px 0 0 0;"><strong>Trend:</strong> {{trendDescription}}</p>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="{{dashboardUrl}}" style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">View Full Dashboard</a>
            </div>
            
            <p>Keep up the great work! Remember, every step forward is progress worth celebrating.</p>
            
            <p>Take care,<br>The MindBridge Team</p>
          </div>
        </div>
      `
    });
  }

  /**
   * Send email using template
   * @param {Object} emailData - Email data
   */
  async sendEmail(emailData) {
    try {
      if (!this.transporter) {
        throw new Error('Email transporter not initialized');
      }

      const { to, template, data, subject, html, text, attachments } = emailData;

      let emailHtml = html;
      let emailSubject = subject;

      // Use template if provided
      if (template && this.templates.has(template)) {
        const templateData = this.templates.get(template);
        emailHtml = this.renderTemplate(templateData.html, data || {});
        emailSubject = this.renderTemplate(templateData.subject, data || {});
      }

      const mailOptions = {
        from: {
          name: 'MindBridge Support',
          address: process.env.EMAIL_FROM || 'support@mindbridge.app'
        },
        to,
        subject: emailSubject,
        html: emailHtml,
        text: text || this.htmlToText(emailHtml),
        attachments: attachments || []
      };

      const result = await this.transporter.sendMail(mailOptions);
      
      logger.info(`Email sent successfully to ${to}`, {
        messageId: result.messageId,
        template,
        subject: emailSubject
      });

      return {
        success: true,
        messageId: result.messageId,
        preview: process.env.NODE_ENV === 'development' ? 
          nodemailer.getTestMessageUrl(result) : null
      };

    } catch (error) {
      logger.error('Error sending email:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Send welcome email to new users
   * @param {Object} user - User object
   */
  async sendWelcomeEmail(user) {
    return await this.sendEmail({
      to: user.email,
      template: 'welcome',
      data: {
        username: user.username,
        dashboardUrl: `${process.env.CLIENT_URL}/dashboard`
      }
    });
  }

  /**
   * Send password reset email
   * @param {Object} user - User object
   * @param {string} resetToken - Reset token
   */
  async sendPasswordResetEmail(user, resetToken) {
    return await this.sendEmail({
      to: user.email,
      template: 'password_reset',
      data: {
        username: user.username,
        resetUrl: `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`
      }
    });
  }

  /**
   * Send weekly summary email
   * @param {Object} user - User object
   * @param {Object} summaryData - Weekly summary data
   */
  async sendWeeklySummary(user, summaryData) {
    return await this.sendEmail({
      to: user.email,
      template: 'weekly_summary',
      data: {
        username: user.username,
        dashboardUrl: `${process.env.CLIENT_URL}/dashboard`,
        ...summaryData
      }
    });
  }

  /**
   * Send bulk emails
   * @param {Array} emails - Array of email data objects
   */
  async sendBulkEmails(emails) {
    const results = [];
    const batchSize = 10;

    for (let i = 0; i < emails.length; i += batchSize) {
      const batch = emails.slice(i, i + batchSize);
      const batchPromises = batch.map(email => this.sendEmail(email));
      const batchResults = await Promise.allSettled(batchPromises);
      
      results.push(...batchResults);
      
      // Small delay between batches to avoid rate limiting
      if (i + batchSize < emails.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    const successful = results.filter(r => r.status === 'fulfilled' && r.value.success).length;
    const failed = results.length - successful;

    logger.info(`Bulk email send completed: ${successful} successful, ${failed} failed`);

    return {
      total: results.length,
      successful,
      failed,
      results
    };
  }

  /**
   * Render template with data
   * @param {string} template - Template string
   * @param {Object} data - Data to inject
   * @returns {string} Rendered template
   */
  renderTemplate(template, data) {
    let rendered = template;

    // Simple template rendering (in production, use a proper template engine like Handlebars)
    Object.entries(data).forEach(([key, value]) => {
      const regex = new RegExp(`{{${key}}}`, 'g');
      rendered = rendered.replace(regex, value || '');
    });

    // Handle conditional blocks (basic implementation)
    rendered = rendered.replace(/{{#if (\w+)}}(.*?){{\/if}}/gs, (match, condition, content) => {
      return data[condition] ? content : '';
    });

    // Handle loops (basic implementation)
    rendered = rendered.replace(/{{#each (\w+)}}(.*?){{\/each}}/gs, (match, arrayName, content) => {
      const array = data[arrayName];
      if (!Array.isArray(array)) return '';
      
      return array.map(item => {
        let itemContent = content;
        if (typeof item === 'object') {
          Object.entries(item).forEach(([key, value]) => {
            const itemRegex = new RegExp(`{{${key}}}`, 'g');
            itemContent = itemContent.replace(itemRegex, value || '');
          });
        } else {
          itemContent = itemContent.replace(/{{this}}/g, item);
        }
        return itemContent;
      }).join('');
    });

    // Clean up any remaining template variables
    rendered = rendered.replace(/{{[^}]+}}/g, '');

    return rendered;
  }

  /**
   * Convert HTML to plain text (basic implementation)
   * @param {string} html - HTML content
   * @returns {string} Plain text
   */
  htmlToText(html) {
    return html
      .replace(/<[^>]*>/g, '') // Remove HTML tags
      .replace(/&nbsp;/g, ' ') // Replace non-breaking spaces
      .replace(/&amp;/g, '&') // Replace HTML entities
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, ' ') // Replace multiple spaces with single space
      .trim();
  }

  /**
   * Validate email address
   * @param {string} email - Email address to validate
   * @returns {boolean} Is valid email
   */
  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Get email statistics
   * @returns {Object} Email service statistics
   */
  getStats() {
    return {
      transporter: this.transporter ? 'connected' : 'disconnected',
      templatesLoaded: this.templates.size,
      environment: process.env.NODE_ENV
    };
  }
}

module.exports = new EmailService();
