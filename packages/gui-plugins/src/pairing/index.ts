import { Plugin } from "@opencode/plugin/gui"
import en from "./i18n/en"
import pair from "./icons/pair.svg?raw"

export default Plugin.define({
  // Not offered in Ulvium: it depends on services Ulvium does not run. An empty list keeps it off everywhere.
  os: [],
  icons: { pair },
  i18n: { en },
})
