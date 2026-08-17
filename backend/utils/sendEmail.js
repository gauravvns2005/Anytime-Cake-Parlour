import nodemailer from 'nodemailer';

export const sendOrderEmail = async (toEmail, orderDetails) => {
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: process.env.SMTP_PORT || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    const mailOptions = {
      from: process.env.EMAIL_FROM || '"Anytime Cake Parlour" <orders@anytimecake.com>',
      to: toEmail,
      subject: `Order Confirmed! #${orderDetails.orderId} - Anytime Cake Parlour`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #FFF8F5; padding: 24px; border-radius: 12px; color: #2D2D2D;">
          <h2 style="color: #E85D75; font-family: Georgia, serif;">Thank You for Your Order!</h2>
          <p>Your 100% Eggless Masterpiece is being prepared with love.</p>
          <hr style="border: 0; border-top: 1px solid #E85D75; margin: 20px 0;" />
          <h3>Order Details (#${orderDetails.orderId})</h3>
          <p><strong>Total Amount:</strong> ₹${orderDetails.totalAmount}</p>
          <p><strong>Delivery Option:</strong> ${orderDetails.deliveryType.toUpperCase()}</p>
          <p><strong>Date & Slot:</strong> ${orderDetails.deliveryDate} (${orderDetails.deliveryTimeSlot})</p>
          <p style="margin-top: 24px; font-size: 13px; color: #777;">Freshly Baked with Love by Anytime Cake Parlour</p>
        </div>
      `
    };

    if (process.env.SMTP_USER && process.env.SMTP_USER !== 'info@anytimecake.com') {
      await transporter.sendMail(mailOptions);
      console.log(`[Email] Order confirmation sent to ${toEmail}`);
    } else {
      console.log(`[Email Mock] Email queued for ${toEmail} for Order #${orderDetails.orderId}`);
    }
  } catch (err) {
    console.error(`[Email Error] Failed to send email: ${err.message}`);
  }
};
