export { handleClerkWebhook as default } from "../../server/clerk-webhook-handler.js";

export const config = {
  api: {
    bodyParser: false,
  },
};
