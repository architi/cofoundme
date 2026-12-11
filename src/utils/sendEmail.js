const { SendEmailCommand } = require("@aws-sdk/client-ses");
const { sesClient } = require("./sesClient");
const { buildRequestEmailHtml } = require("./emailTemplate");

const createSendEmailCommand = (
  toAddress,
  fromAddress,
  { toName, fromName },
  subject,
  body = {},
) => {
  return new SendEmailCommand({
    Destination: {
      ToAddresses: [toAddress],
    },
    Message: {
      Body: {
        Html: {
          Charset: "UTF-8",
          Data:
            body.html ||
            buildRequestEmailHtml({
              toName,
              fromName,
              profileUrl: "https://cofoundme.in",
            }),
        },
        Text: {
          Charset: "UTF-8",
          Data:
            body.text ||
            `Hey ${toName}, ${fromName} just slid into your requests on CoFoundMe. Take a look: https://cofoundme.in`,
        },
      },
      Subject: {
        Charset: "UTF-8",
        Data: subject,
      },
    },
    Source: fromAddress,
  });
};

const run = async (
  toAddress,
  { toName, fromName },
  subject = `${fromName} just slid into your requests`,
  body,
) => {
  const command = createSendEmailCommand(
    toAddress,
    "architi@cofoundme.in",
    {
      toName,
      fromName,
    },
    subject,
    body,
  );

  try {
    return await sesClient.send(command);
  } catch (err) {
    console.error("SES send failed:", err.name, err.message);
    return null;
  }
};

module.exports = { run };
