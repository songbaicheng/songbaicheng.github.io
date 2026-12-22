import { defineClientConfig } from "vuepress/client";
import HomeAtmosphere from "./components/HomeAtmosphere.vue";
import SelectionFlower from "./components/SelectionFlower.vue";

export default defineClientConfig({
  rootComponents: [SelectionFlower, HomeAtmosphere],
});
