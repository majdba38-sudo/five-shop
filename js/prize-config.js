/*
 * Store-owner settings for the welcome prize wheel (عجلة الغنائم).
 * Edit only these values. Discount and gift fields stay empty until the store owner
 * approves them, so the wheel never shows an invented code, percentage, or gift.
 */
window.KhamsPrizeConfig = {
  // 'session' = once per browser session, 'day' = once per calendar day, 'visitor' = once per visitor on this browser.
  displayFrequency: 'visitor',

  // Total spins allowed in one display period. Only a "try again" result can use a further spin.
  maxSpins: 2,

  // Delay before the automatic pop-up appears, in milliseconds.
  showDelayMs: 900,

  // Length of the wheel animation, in milliseconds.
  spinDurationMs: 5200,

  // Discount settings. type: 'percent' (value is a percentage) or 'fixed' (value is an amount in هِمّة).
  // value stays 0 until configured; a code without a value is shown on the prize card but cannot be applied.
  discount: {
    code: '',
    type: 'percent',
    value: 0,
    // true = one use per visitor (checked against recorded orders on this device).
    oneTimePerVisitor: true
  },

  // Free gift settings. The gift is shown and redeemable only when a name is configured.
  gift: {
    name: '',
    description: ''
  }
};
