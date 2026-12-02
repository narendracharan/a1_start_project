const nodemailer = require("nodemailer");

const sendMail = async (to, subject, name,body) => {
  console.log("name", name,);
  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com", // ✅ Correct Gmail SMTP
    port: 587,
    secure: false, // STARTTLS
    auth: {
      user: "s04450647@gmail.com", // ✅ Gmail address
      pass: "fwgz znds chrd mchw", // ✅ Gmail App Password (not normal password)
    },
  });
  var mailOptions = {
    from: { name: "A1Star", address: "s04450647@gmail.com" },
    to: to,
    subject: "A1Star",
    text: body,
    html: `<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Welcome to Auto Star</title>
  </head>
  <body
    style="
      margin: 0;
      padding: 0;
      font-family: Arial, sans-serif;
      background-color: #f7f9fc;
    "
  >
    <table
      width="100%"
      cellpadding="0"
      cellspacing="0"
      border="0"
      bgcolor="#f7f9fc"
      style="max-width: 600px; margin: 0 auto"
    >
      <!-- Header with Logo Area -->
      <tr>
        <td align="center" style="padding: 40px 20px 20px 20px">
          <!-- Logo Container - Replace with your actual logo -->
          <div
            style="
              background-color: white;
              padding: 20px;
              border-radius: 8px;
              box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
              display: inline-block;
            "
          >
            <!-- 
                        REPLACE THE BELOW DIV WITH YOUR LOGO IMAGE 
                        Example: <img src="https://verento.s3.me-central-1.amazonaws.com/Admins/1767350236068.jpg" alt="Auto Star" style="max-width: 200px; height: auto;">
                    -->
            <div
              style="
                text-align: center;
                min-height: 80px;
                display: flex;
                flex-direction: column;
                justify-content: center;
              "
            >
              <!-- Temporary placeholder - Replace with actual logo -->
              <div style="margin-bottom: 10px">
                <img
                  src=""https://ahlaintourist.s3.me-central-1.amazonaws.com/User/1767590707758.png"
                  style="width: 100px; object-fit: contain"
                  alt=""
                />
              </div>
            </div>
            <!-- 
                        TO USE YOUR LOGO IMAGE, REPLACE THE ABOVE DIV WITH:
                        <img src="YOUR_LOGO_URL_HERE" alt="Auto Star" width="200" height="80" style="display: block; margin: 0 auto;">
                    -->
          </div>
        </td>
      </tr>

      <!-- Main Content -->
      <tr>
        <td>
          <table
            width="100%"
            cellpadding="0"
            cellspacing="0"
            border="0"
            bgcolor="white"
            style="
              border-radius: 8px;
              box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
              margin: 20px 0;
            "
          >
            <tr>
              <td style="padding: 40px 30px">
                <!-- Title -->
                <h2
                  style="
                    color: #fc7f75;
                    margin: 0 0 20px 0;
                    font-size: 24px;
                    text-align: center;
                  "
                >
               Welcome to Auto Star
                </h2>

                <!-- Message -->
                <p
                  style="
                    color: #555;
                    line-height: 1.6;
                    margin: 0 0 25px 0;
                    font-size: 16px;
                    text-align: center;
                  "
                >
                 ${body}
                </p>
                <!-- Instructions -->

            </tr>
          </table>
        </td>
      </tr>

      <!-- Footer -->
      <tr>
        <td style="padding: 30px 20px 40px 20px">
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td
                align="center"
                style="padding-top: 20px; border-top: 1px solid #e0e0e0"
              >
                <p style="color: #777; font-size: 14px; margin: 5px 0">
                  Need help? Contact our support team
                </p>
                <p
                  style="
                    color: #999;
                    font-size: 13px;
                    margin: 5px 0;
                    line-height: 1.5;
                  "
                >
                  This is an automated message. Please do not reply.<br />
                  &copy; 2023 Auto Star - السنة الثانية. All rights reserved.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`,
  };
  //  if (attachments) mailOptions.attachments = attachments;

  transporter.sendMail(mailOptions, function (error, info) {
    if (error) {
      console.error("Exception", error);
      // return res.status(500).json({
      //   code: "SERVER_ERROR",
      //   description: "something went wrong, Please try again",
      //   error: error,
      // });
    } else {
      console.info("Email sent: " + info.response);
      // return res.status(200).json({
      //   message: "Notification sent by mail successfully",
      //   data: info.response,
      // });
    }
  });
};

module.exports = sendMail;
