import nodemailer from 'nodemailer'
import fs from 'fs'
import path from 'path'

class EmailService {
  private transporter: nodemailer.Transporter

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT) : 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    })
  }

  private readTemplate(templateName: string): string {
    const templatePath = path.join(__dirname, '..', 'mailTemplates', templateName)
    try {
      return fs.readFileSync(templatePath, 'utf8')
    } catch (error) {
      console.error(`Error reading template ${templateName}:`, error)
      throw new Error(`Template ${templateName} not found`)
    }
  }

  private processTemplate(template: string, variables: Record<string, string>): string {
    let processedTemplate = template
    
    // Replace all variables in the template
    Object.entries(variables).forEach(([key, value]) => {
      const placeholder = `{{${key}}}`
      processedTemplate = processedTemplate.replace(new RegExp(placeholder, 'g'), value)
    })
    
    return processedTemplate
  }

  async sendPaymentConfirmationEmail(
    userEmail: string,
    userName: string,
    eventTitle: string,
    eventDate: string,
    eventTime: string,
    eventLocation: string,
    paymentId: string,
    amount: string,
    currency: string = 'INR',
    paymentDate?: string
  ): Promise<void> {
    try {
      // Read the HTML template
      const template = this.readTemplate('paymentConfirmation.html')
      
      // Process the template with variables
      const htmlContent = this.processTemplate(template, {
        userName,
        eventTitle,
        eventDate,
        eventTime,
        eventLocation,
        paymentId,
        amount,
        currency,
        paymentDate: paymentDate || new Date().toLocaleDateString('en-IN')
      })

      // Create plain text version
      const textContent = `
Hi ${userName},

Your registration for "${eventTitle}" has been confirmed!

Event Details:
- Title: ${eventTitle}
- Date: ${eventDate}
- Time: ${eventTime}
- Location: ${eventLocation}

Payment Details:
- Payment ID: ${paymentId}
- Amount: ₹${amount} ${currency}
- Date: ${paymentDate || new Date().toLocaleDateString('en-IN')}

Thank you for registering!

Best regards,
DEVS Society Team
      `.trim()

      // Send the email
      await this.transporter.sendMail({
        from: process.env.SMTP_USER,
        to: userEmail,
        subject: `Payment Confirmed: ${eventTitle}`,
        text: textContent,
        html: htmlContent
      })

      console.log(`Payment confirmation email sent to ${userEmail}`)
    } catch (error) {
      console.error('Error sending payment confirmation email:', error)
      throw error
    }
  }

  async sendRegistrationConfirmationEmail(
    userEmail: string,
    userName: string,
    eventTitle: string,
    eventDate: string,
    eventTime: string,
    eventLocation: string,
    adminInfo?: string
  ): Promise<void> {
    try {
      // For free events, we can use a simpler template or the same template with payment info removed
      const template = this.readTemplate('paymentConfirmation.html')
      
      // Process the template with variables (set payment info to "Free Event")
      const htmlContent = this.processTemplate(template, {
        userName,
        eventTitle,
        eventDate,
        eventTime,
        eventLocation,
        paymentId: 'N/A (Free Event)',
        amount: '0',
        currency: 'INR',
        paymentDate: new Date().toLocaleDateString('en-IN')
      })

      // Create plain text version
      const textContent = `
Hi ${userName},

Your registration for "${eventTitle}" has been confirmed!

Event Details:
- Title: ${eventTitle}
- Date: ${eventDate}
- Time: ${eventTime}
- Location: ${eventLocation}${adminInfo ? `\n- Admin: ${adminInfo}` : ''}

Registration Status: Confirmed

Thank you for registering!

Best regards,
DEVS Society Team
      `.trim()

      // Send the email
      await this.transporter.sendMail({
        from: process.env.SMTP_USER,
        to: userEmail,
        subject: `Registration Confirmed: ${eventTitle}`,
        text: textContent,
        html: htmlContent
      })

      console.log(`Registration confirmation email sent to ${userEmail}`)
    } catch (error) {
      console.error('Error sending registration confirmation email:', error)
      throw error
    }
  }
}

export default new EmailService() 