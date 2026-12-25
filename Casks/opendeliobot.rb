cask "opendeliobot" do
  arch arm: "arm64", intel: "x64"

  version "0.1.221"
  sha256 :no_check

  url "https://github.com/Braand-web/Deliobot/releases/download/v#{version}/OpenDeliobot-#{version}-#{arch}.dmg"
  name "OpenDeliobot"
  desc "Desktop workspace for AI assistants"
  homepage "https://github.com/Braand-web/Deliobot"

  auto_updates true
  depends_on macos: :monterey

  app "OpenDeliobot.app"
end
