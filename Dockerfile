# Official Claude Code Devcontainer for Daytona
# Based exactly on https://github.com/anthropics/claude-code/.devcontainer/Dockerfile

FROM node:20

# Set timezone argument (matches official devcontainer)
ARG TZ=America/Los_Angeles
ARG CLAUDE_CODE_VERSION=latest
ARG GIT_DELTA_VERSION=0.18.2
ARG ZSH_IN_DOCKER_VERSION=1.2.0

ENV TZ=${TZ}

# Install system dependencies exactly as Claude Code devcontainer
RUN apt-get update && apt-get install -y \
    git \
    zsh \
    sudo \
    fzf \
    iptables \
    ipset \
    iproute2 \
    dnsutils \
    jq \
    nano \
    vim \
    curl \
    unzip \
    && rm -rf /var/lib/apt/lists/*

# Create node user with proper permissions (matches official setup)
RUN usermod -aG sudo node && \
    echo 'node ALL=(ALL) NOPASSWD:ALL' >> /etc/sudoers

# Install git-delta (exact version from official devcontainer)
RUN curl -L https://github.com/dandavison/delta/releases/download/${GIT_DELTA_VERSION}/git-delta_${GIT_DELTA_VERSION}_amd64.deb -o /tmp/git-delta.deb \
    && dpkg -i /tmp/git-delta.deb \
    && rm /tmp/git-delta.deb

# Set up bash history persistence (matches official setup)
RUN SNIPPET="export PROMPT_COMMAND='history -a' && export HISTFILE=/commandhistory/.bash_history" \
    && mkdir /commandhistory \
    && touch /commandhistory/.bash_history \
    && chown -R node /commandhistory \
    && echo "$SNIPPET" >> "/home/node/.bashrc"

# Configure npm global directory (matches official setup)
RUN mkdir -p /home/node/.npm-global && \
    chown -R node:node /home/node/.npm-global && \
    echo 'export PATH=~/.npm-global/bin:$PATH' >> /home/node/.bashrc && \
    echo 'export PATH=~/.npm-global/bin:$PATH' >> /home/node/.zshrc

# Install Oh My Zsh as node user (matches official setup)
USER node
RUN sh -c "$(curl -fsSL https://raw.github.com/ohmyzsh/ohmyzsh/master/tools/install.sh)" "" --unattended

# Install Claude Code globally (matches official setup)
RUN npm config set prefix '~/.npm-global' && \
    npm install -g @anthropic-ai/claude-code@${CLAUDE_CODE_VERSION}

# Switch back to root to set up final configuration
USER root

# Copy firewall initialization script (matches official security setup)
COPY init-firewall.sh /init-firewall.sh
RUN chmod +x /init-firewall.sh

# Create workspace and config directories (matches official setup)
RUN mkdir -p /workspace && chown -R node:node /workspace
RUN mkdir -p /home/node/.config/claude && chown -R node:node /home/node/.config

# Configure environment variables (matches official devcontainer)
ENV NODE_OPTIONS="--max-old-space-size=4096"
ENV CLAUDE_CONFIG_DIR="/home/node/.config/claude"

# Set working directory
WORKDIR /workspace

# Set up proper shell for node user (matches official setup)
RUN chsh -s /bin/zsh node

# Switch to non-root user (matches official security setup)
USER node

# Set default shell
SHELL ["/bin/zsh", "-c"]

# Default command
CMD ["zsh"]