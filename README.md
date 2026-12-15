# Chat

Exchange messages in workspace channels. Set a display nickname under My settings. Messages refresh every two seconds.

Install plugin.zip from the latest GitHub release in Backtick Admin → Plugins. Review permissions and enable it, then use Plugins in the workspace sidebar to approve it for the workspace. Requires the Backtick plugin platform branch and API 1.

## Build

Until SDK publication, clone [the SDK](https://github.com/DDDASHXD/backtick-plugin-sdk) alongside this repository, then run npm ci and npm pack there. In this directory run npm install --no-save --package-lock=false ../backtick-plugin-sdk/dddashxd-backtick-plugin-sdk-0.1.0.tgz followed by npm run build.
