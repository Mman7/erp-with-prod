import { createPinia } from "pinia";
import { createApp, type Component } from "vue";
import App from "./App.vue";
import "./styles.css";

createApp(App as Component)
  .use(createPinia())
  .mount("#app");
