import Mailgen from "mailgen";
import nodemailer from "nodemailer";

const sendEmail = async (options) => {

  const mailGenerator = new Mailgen({
    theme: "default",
    product: {
      name: "Task Manager",
      link: "http://taskmanagerlink.com/"
    }
  });

  const emailText = mailGenerator.generatePlaintext(options.mailGenContent);
  const emailHtml = mailGenerator.generate(options.mailGenContent);

  const transporter = nodemailer.createTransport({
    host: process.env.MAIL_TRAP_SMTP_HOST,
    port: process.env.MAIL_TRAP_SMTP_PORT,
    auth: {
      user: process.env.MAIL_TRAP_USERNAME,
      pass: process.env.MAIL_TRAP_PASS
    }
  });

  await transporter.sendMail({
    from: "mail.taskmanager@example.com",
    to: options.email,
    subject: options.subject,
    text: emailText,
    html: emailHtml
  });
};

const emailVerificationMailGenContent = (username, verificationUrl) => {
  return {
    body: {
      name: username,
      intro: "Welcome to our application!",
      action: {
        instructions: "Please click below to verify your email:",
        button: {
          color: "#22BC66",
          text: "Verify Email",
          link: verificationUrl
        }
      }
    }
  };
};

const forgotPasswordVerificationMailGenContent = (username, resetUrl) => {
  return {
    body: {
      name: username,
      intro: "We received a request to reset your password.",
      action: {
        instructions: "Click below to reset password:",
        button: {
          color: "#FF0000",
          text: "Reset Password",
          link: resetUrl
        }
      }
    }
  };
};

export {
  sendEmail,
  emailVerificationMailGenContent,
  forgotPasswordVerificationMailGenContent
};