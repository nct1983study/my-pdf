import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.mailtrap.io',
  port: parseInt(process.env.SMTP_PORT || '2525'),
  auth: {
    user: process.env.EMAIL_USER || 'test_user',
    pass: process.env.EMAIL_PASS || 'test_pass',
  },
});

export const sendFileEmail = async (to: string, toolType: string, downloadLink: string) => {
  try {
    await transporter.sendMail({
      from: '"Pandafun" <noreply@pandafun.com>',
      to,
      subject: `Your ${toolType} file is ready!`,
      html: `
        <div style="font-family: Arial, sans-serif; text-align: center; padding: 20px;">
          <h2>Pandafun PDF Tools</h2>
          <p>Your file has been successfully processed using the <strong>${toolType}</strong> tool.</p>
          <a href="${downloadLink}" style="display: inline-block; padding: 10px 20px; background-color: #10B981; color: white; text-decoration: none; border-radius: 5px; margin-top: 15px;">Download File</a>
          <p style="margin-top: 20px; font-size: 12px; color: #666;">If you didn't request this, please ignore this email.</p>
        </div>
      `,
    });
    console.log(`Email sent to ${to}`);
  } catch (error) {
    console.error('Error sending email:', error);
  }
};
