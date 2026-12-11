const cron = require("node-cron");
const ConnectionRequestModel = require("../models/connectionRequest");
const {subWeeks} = require("date-fns");
const sendEmail = require("./sendEmail");

cron.schedule(
  "22 22 * * fri",
  async () => {
    try {
      const pendingRequests = await ConnectionRequestModel.find({
        status: "interested",
        createdAt: {
          $lt: subWeeks(new Date(), 1),
          $gte: subWeeks(new Date(), 2),
        },
      }).populate("fromUserId toUserId", "firstName emailId");

      const users = new Map(
        pendingRequests.map((req) => [
          req.toUserId.emailId,
          req.toUserId.firstName,
        ]),
      );

      for (const [email, firstName] of users) {
        await sendEmail.run(
          email,
          { toName: firstName, fromName: "CoFoundMe" },
          "Hurrah! It's finally weekend, take a look at your pending connection requests",
          {
            text: `Hey ${firstName}, you have pending connection requests waiting on CoFoundMe. Take a look: https://cofoundme.in`,
            html: `<p>Hey ${firstName},</p>
           <p>You have pending connection requests waiting on CoFoundMe.</p>
           <p><a href="https://cofoundme.in">Take a look</a></p>`,
          },
        );
      }
    } catch (error) {
      console.log("caught an error in cronjob due to: " + error.message);
    }
  },
  { timezone: "Asia/Kolkata" },
);