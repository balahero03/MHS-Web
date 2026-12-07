// Neon services for this project. Apply with: neon deploy
import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  buckets: {
    // NMD'26 registration uploads: college ID cards and payment receipts. Private: read only through signed links.
    "nmd-uploads": { access: "private" },
  },
});
