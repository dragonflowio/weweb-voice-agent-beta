export default {
  type: "element",
  name: "voice-agent-beta",
  editor: {
    label: {
      en: "Voice Agent Beta"
    }
  },
  icon: "ww-icon ww-icon-button",
  category: "custom",
  properties: {
    xanoEndpoint: {
      label: { en: "Xano API Endpoint" },
      type: "Text",
      section: "settings",
      defaultValue: "",
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: "string",
        tooltip: "URL of the Xano API endpoint for voice conversations"
      },
      propertyHelp: "The full URL to your Xano API endpoint that handles voice conversations"
      /* wwEditor:end */
    },
    conversationId: {
      label: { en: "Conversation ID" },
      type: "Text",
      section: "settings",
      defaultValue: "",
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: "string",
        tooltip: "Unique identifier for the conversation session"
      },
      propertyHelp: "Leave empty to start a new conversation, or provide an existing conversation ID"
      /* wwEditor:end */
    },
    silenceDuration: {
      label: { en: "Silence Duration (ms)" },
      type: "Number",
      section: "settings",
      min: 500,
      max: 5000,
      step: 500,
      defaultValue: 1000,
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: "number",
        tooltip: "Duration in milliseconds to detect end of user speech"
      },
      propertyHelp: "How long to wait in silence before considering the user has finished speaking (500-5000ms)"
      /* wwEditor:end */
    },
    startConversation: {
      label: { en: "Start Conversation" },
      type: "OnOff",
      section: "settings",
      defaultValue: false,
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: "boolean",
        tooltip: "Set to true to start the voice conversation"
      },
      propertyHelp: "Toggle to start or stop the voice conversation. Set to true to begin."
      /* wwEditor:end */
    },
    microphoneIconColor: {
      label: { en: "Microphone Icon Color" },
      type: "Color",
      section: "style",
      defaultValue: "#007AFF",
      bindable: true
    },
    listeningColor: {
      label: { en: "Listening State Color" },
      type: "Color",
      section: "style",
      defaultValue: "#34C759",
      bindable: true
    },
    speakingColor: {
      label: { en: "Speaking State Color" },
      type: "Color",
      section: "style",
      defaultValue: "#FF9500",
      bindable: true
    },
    inactiveColor: {
      label: { en: "Inactive State Color" },
      type: "Color",
      section: "style",
      defaultValue: "#8E8E93",
      bindable: true
    },
    textColor: {
      label: { en: "Text Color" },
      type: "Color",
      section: "style",
      defaultValue: "#000000",
      bindable: true
    },
    fontSize: {
      label: { en: "Font Size" },
      type: "Length",
      section: "style",
      defaultValue: "14px",
      bindable: true
    },
    iconSize: {
      label: { en: "Icon Size" },
      type: "Length",
      section: "style",
      defaultValue: "48px",
      bindable: true
    },
    inactiveText: {
      label: { en: "Inactive State Text" },
      type: "Text",
      section: "settings",
      defaultValue: "Inactive",
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: "string",
        tooltip: "Text displayed when the agent is inactive"
      },
      propertyHelp: "Text to display when the voice agent is in an inactive state"
      /* wwEditor:end */
    },
    speakingText: {
      label: { en: "Speaking State Text" },
      type: "Text",
      section: "settings",
      defaultValue: "Speaking...",
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: "string",
        tooltip: "Text displayed when the agent is speaking"
      },
      propertyHelp: "Text to display when the agent is speaking"
      /* wwEditor:end */
    },
    listeningText: {
      label: { en: "Listening State Text" },
      type: "Text",
      section: "settings",
      defaultValue: "Listening...",
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: "string",
        tooltip: "Text displayed when the agent is listening"
      },
      propertyHelp: "Text to display when the agent is listening for user input"
      /* wwEditor:end */
    },
    showAutoSendAnimation: {
      label: { en: "Show Auto-Send Animation" },
      type: "OnOff",
      section: "style",
      defaultValue: true,
      bindable: true,
      /* wwEditor:start */
      bindingValidation: {
        type: "boolean",
        tooltip: "Enable glowing animation during auto-send countdown"
      },
      propertyHelp: "Show a glowing/dimming animation on the microphone when silence is detected and auto-send countdown is active"
      /* wwEditor:end */
    }
  },
  triggerEvents: [
    { name: "conversation-started", label: { en: "On conversation started" }, event: { conversationId: "" } },
    { name: "conversation-stopped", label: { en: "On conversation stopped" }, event: {} },
    { name: "user-speaking", label: { en: "On user speaking" }, event: {} },
    { name: "user-finished", label: { en: "On user finished speaking" }, event: {} },
    { name: "agent-speaking", label: { en: "On agent speaking" }, event: {} },
    { name: "agent-finished", label: { en: "On agent finished speaking" }, event: {} },
    { name: "error", label: { en: "On error" }, event: { message: "", error: "" } }
  ]
};

