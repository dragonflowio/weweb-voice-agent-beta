# Setup Instructions for Voice Agent Beta Component

## Install Node.js and npm

You need Node.js (which includes npm) to develop and build this WeWeb component. Choose one of the following methods:

### Option 1: Install Node.js directly (Easiest)

1. Visit [nodejs.org](https://nodejs.org/)
2. Download the LTS (Long Term Support) version for macOS
3. Run the installer and follow the prompts
4. Restart your terminal

### Option 2: Install via Homebrew (Recommended for developers)

1. **Install Homebrew** (if not already installed):
   ```bash
   /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
   ```
   Follow the prompts and enter your password when requested.

2. **Install Node.js**:
   ```bash
   brew install node
   ```

3. **Verify installation**:
   ```bash
   node --version
   npm --version
   ```

### Option 3: Install using nvm (Node Version Manager)

1. **Install nvm**:
   ```bash
   curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
   ```

2. **Restart your terminal** or run:
   ```bash
   source ~/.zshrc
   ```

3. **Install Node.js LTS**:
   ```bash
   nvm install --lts
   nvm use --lts
   ```

4. **Verify installation**:
   ```bash
   node --version
   npm --version
   ```

## After Installing Node.js

1. **Navigate to the project directory** (if not already there):
   ```bash
   cd /Users/fernandomondragon/voice-agent-beta
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run serve
   ```

4. **Or specify a custom port**:
   ```bash
   npm run serve -- --port=4040
   ```

5. **Build for production**:
   ```bash
   npm run build
   ```

## Troubleshooting

- If `npm` command is not found after installation, restart your terminal
- If you're using nvm, make sure to run `nvm use --lts` in each new terminal session, or add it to your `~/.zshrc`
- For Homebrew on Apple Silicon Macs, you may need to add Homebrew to your PATH:
  ```bash
  echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zshrc
  eval "$(/opt/homebrew/bin/brew shellenv)"
  ```

## Next Steps

Once Node.js is installed and you've run `npm install`, you can:
1. Start the development server with `npm run serve`
2. Add the component to WeWeb editor using the development URL
3. Configure your Xano endpoint and test the voice conversation functionality

