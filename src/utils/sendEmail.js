const { SendEmailCommand } = require("@aws-sdk/client-ses");
const { sesClient } = require("./sesClient");
const { buildRequestEmailHtml } = require("./emailTemplate");

const createSendEmailCommand = (
  toAddress,
  fromAddress,
  { toName, fromName },
) => {
  return new SendEmailCommand({
    Destination: {
      ToAddresses: [toAddress],
    },
    Message: {
      Body: {
        Html: {
          Charset: "UTF-8",
          Data: buildRequestEmailHtml({
            toName,
            fromName,
            profileUrl: "https://cofoundme.in",
          }),
        },
        Text: {
          Charset: "UTF-8",
          Data: `Hey ${toName}, ${fromName} just slid into your requests on CoFoundMe. Take a look: https://cofoundme.in`,
        },
      },
      Subject: {
        Charset: "UTF-8",
        Data: `${fromName} just slid into your requests`,
      },
    },
    Source: fromAddress,
  });
};

const run = async (toAddress, { toName, fromName }) => {
  const command = createSendEmailCommand(toAddress, "architi@cofoundme.in", {
    toName,
    fromName,
  });

  try {
    return await sesClient.send(command);
  } catch (err) {
    console.error("SES send failed:", err.name, err.message);
    return null; 
  }
};

module.exports = { run };
