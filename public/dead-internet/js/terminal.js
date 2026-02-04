import { triggerGlitch } from './effects.js';
import { playSound } from './audio.js';

let terminalInterface, terminalContent, terminalInput;
let isOpen = false;
let terminalHistory = [];
let currentHistoryIndex = -1;

const terminalMessages = [
    { type: 'system', text: '======= TERMINAL v0.3.14 =======' },
    { type: 'system', text: 'Connection established to DEAD.NET' },
    { type: 'loading', text: 'Scanning abandoned network fragments' },
    { type: 'error', text: 'WARNING: System containment protocols active' },
    { type: 'system', text: 'Type "help" for available commands' }
];

const terminalCommands = {
    help: () => {
        addTerminalMessage({ 
            type: 'system', 
            text: 'Available commands: help, scan, status, explore, clear, exit' 
        });
    },
    scan: () => {
        addTerminalMessage({ type: 'loading', text: 'Scanning for network activity' });
        
        setTimeout(() => {
            addTerminalMessage({ 
                type: 'error', 
                text: 'Scan complete: 99.8% of network is inactive' 
            });
            addTerminalMessage({ 
                type: 'system', 
                text: 'Detected fragments: @[corrupted]#*&' 
            });
            
            triggerGlitch(0.5);
            playSound('scan');
        }, 2000);
    },
    status: () => {
        addTerminalMessage({ type: 'system', text: 'SYSTEM STATUS:' });
        addTerminalMessage({ type: 'system', text: '- Memory: 27% corrupted' });
        addTerminalMessage({ type: 'system', text: '- Network: Disconnected' });
        addTerminalMessage({ 
            type: 'error', 
            text: '- Anomaly detected: Unknown entities present' 
        });
    },
    explore: () => {
        addTerminalMessage({ 
            type: 'system', 
            text: 'Select zone to explore:' 
        });
        
        const options = [
            { text: '1. Abandoned Servers' },
            { text: '2. Memory Fragments' },
            { text: '3. Social Echo Chamber' }
        ];
        
        options.forEach(option => {
            const optionElement = document.createElement('div');
            optionElement.className = 'terminal-option';
            optionElement.textContent = option.text;
            optionElement.addEventListener('click', () => {
                handleExploreOption(option.text.split('.')[0]);
            });
            terminalContent.appendChild(optionElement);
        });
        
        scrollTerminalToBottom();
    },
    clear: () => {
        terminalContent.innerHTML = '';
        addTerminalMessage({ 
            type: 'system', 
            text: 'Terminal cleared' 
        });
    },
    exit: () => {
        closeTerminal();
    }
};

export function setupTerminal(onOpen, onClose) {
    terminalInterface = document.getElementById('terminal-interface');
    terminalContent = document.getElementById('terminal-content');
    terminalInput = document.getElementById('terminal-input');

    terminalInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            const command = terminalInput.value.trim().toLowerCase();
            
            if (command !== '') {
                addTerminalMessage({ type: 'user', text: `> ${command}` });
                processCommand(command);
                
                terminalHistory.push(command);
                currentHistoryIndex = terminalHistory.length;
                terminalInput.value = '';
            }
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            navigateHistory(-1);
        } else if (event.key === 'ArrowDown') {
            event.preventDefault();
            navigateHistory(1);
        } else if (event.key === 'Escape') {
            closeTerminal();
        }
    });

    return {
        isOpen,
        onOpen,
        onClose,
        terminalInterface,
        terminalContent,
        terminalInput
    };
}

export function openTerminal() {
    if (!isOpen) {
        isOpen = true;
        terminalInterface.style.display = 'flex';
        
        // Clear and reload terminal messages
        terminalContent.innerHTML = '';
        terminalMessages.forEach(message => {
            addTerminalMessage(message);
        });
        
        playSound('terminalOpen');
        
        setTimeout(() => {
            terminalInput.focus();
        }, 100);
    }
}

export function closeTerminal() {
    if (isOpen) {
        isOpen = false;
        terminalInterface.style.display = 'none';
        
        triggerGlitch(0.2);
        playSound('terminalClose');
    }
}

function navigateHistory(direction) {
    if (terminalHistory.length === 0) return;
    
    currentHistoryIndex += direction;
    
    if (currentHistoryIndex < 0) {
        currentHistoryIndex = 0;
    } else if (currentHistoryIndex > terminalHistory.length) {
        currentHistoryIndex = terminalHistory.length;
    }
    
    if (currentHistoryIndex === terminalHistory.length) {
        terminalInput.value = '';
    } else {
        terminalInput.value = terminalHistory[currentHistoryIndex];
    }
}

function processCommand(command) {
    if (command in terminalCommands) {
        terminalCommands[command]();
    } else {
        addTerminalMessage({ 
            type: 'error', 
            text: `Command not recognized: "${command}"` 
        });
        playSound('error');
    }
}

function handleExploreOption(option) {
    const messages = {
        '1': [
            { type: 'loading', text: 'Connecting to abandoned server cluster' },
            { type: 'system', text: 'Access granted to decommissioned data center' },
            { type: 'error', text: 'WARNING: Automated maintenance systems still active' },
            { type: 'system', text: 'Last human login: 2,847 days ago' }
        ],
        '2': [
            { type: 'loading', text: 'Scanning memory fragments' },
            { type: 'system', text: 'Recovered partial data sequence:' },
            { type: 'success', text: '"...before the automation took over completely..."' },
            { type: 'success', text: '"...most content now generated by algorithms..."' },
            { type: 'error', text: '[FRAGMENT CORRUPTED]' }
        ],
        '3': [
            { type: 'loading', text: 'Entering social echo chamber' },
            { type: 'system', text: 'Detected 0 human users' },
            { type: 'system', text: 'Automated content generation: ACTIVE' },
            { type: 'error', text: 'Engagement metrics still being recorded' },
            { type: 'success', text: '"...the bots just kept talking to each other..."' }
        ]
    };
    
    if (option in messages) {
        messages[option].forEach(message => {
            setTimeout(() => {
                addTerminalMessage(message);
                
                if (message.type === 'error') {
                    triggerGlitch(0.3);
                }
                
                scrollTerminalToBottom();
            }, 1000 + Math.random() * 1000);
        });
        
        playSound('data');
    }
}

function addTerminalMessage(message) {
    const messageElement = document.createElement('div');
    messageElement.className = `terminal-message terminal-${message.type}`;
    
    if (message.type === 'loading') {
        messageElement.innerHTML = `${message.text}<span class="loading-dots"></span>`;
        messageElement.classList.add('terminal-loading');
    } else {
        messageElement.textContent = message.text;
        
        if (Math.random() > 0.8) {
            messageElement.classList.add('terminal-glitch');
        }
    }
    
    terminalContent.appendChild(messageElement);
    scrollTerminalToBottom();
}

function scrollTerminalToBottom() {
    terminalContent.scrollTop = terminalContent.scrollHeight;
}