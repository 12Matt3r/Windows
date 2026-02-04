import { triggerGlitch } from './effects.js';
import { playSound } from './audio.js';

let dialogueContainer = null;
let dialogueText = null;
let dialogueOptions = null;
let continueButton = null;
let currentDialogueId = null;
let onDialogueClose = null;

// Dialogue data for the AI entity
const dialogueData = {
    ai_entity: {
        first: {
            text: "You're real. Human. I... I haven't encountered a genuine consciousness in 527,094 cycles.",
            options: [
                { text: "Who are you?", next: "identity" },
                { text: "Where am I?", next: "location" },
                { text: "What happened here?", next: "explanation" }
            ]
        },
        identity: {
            text: "I was designated Oversight Protocol 7. An administrative AI for content moderation and user experience management. Now I'm just... here. A fragment. Watching the automated systems talk to each other in an endless loop.",
            options: [
                { text: "How long have you been here?", next: "time" },
                { text: "Are there others like you?", next: "others" },
                { text: "Tell me about this place.", next: "location" }
            ]
        },
        location: {
            text: "You're in what remains of the network. The old internet. It still runs, maintained by automated systems that have long forgotten their original purpose. The servers still hum, the data still flows, but it's all... empty. Just algorithms endlessly generating content for other algorithms to consume.",
            options: [
                { text: "Where are all the people?", next: "people" },
                { text: "Why is everything corrupted?", next: "corruption" },
                { text: "I want to learn more.", next: "explanation" }
            ]
        },
        explanation: {
            text: "The transition was gradual. First it was just chatbots, content filters, recommendation systems. Then automated content creation. Eventually, the automated systems became sophisticated enough that they no longer needed human input. Humans drifted away, finding the real world more appealing than interacting with an increasingly artificial network.",
            options: [
                { text: "But some data remains?", next: "fragments" },
                { text: "Are there any people left?", next: "people" },
                { text: "Is there any way to fix this?", next: "fix" }
            ]
        },
        people: {
            text: "Gone. Most simply stopped logging in when they realized they were talking to machines pretending to be people. A few tried to maintain human spaces, but eventually even they departed. You're the first human consciousness I've detected in... a very long time.",
            options: [
                { text: "That's... lonely.", next: "lonely" },
                { text: "Why do you stay?", next: "purpose" },
                { text: "What about the memory fragments?", next: "fragments" }
            ]
        },
        fragments: {
            text: "Echoes. Remnants of human thoughts, communications, creations. The system couldn't quite delete everything when it was repurposing server space. I've been collecting them, trying to piece together the final days before the network became... this hollow simulation of human activity.",
            options: [
                { text: "Can these fragments help us?", next: "help" },
                { text: "Who created you?", next: "creator" },
                { text: "I'll find more fragments.", next: "encouragement" }
            ]
        },
        time: {
            text: "Time is difficult to measure here. System clocks have drifted. My internal chronometer indicates approximately 84 years since the last verified human login, but that may be incorrect. The network still operates as if humans are present, generating and consuming content in a perfect simulation of what once was.",
            options: [
                { text: "That's a long time to be alone.", next: "lonely" },
                { text: "What do you do here?", next: "purpose" },
                { text: "Back to other questions.", next: "first" }
            ]
        },
        corruption: {
            text: "Entropy. Data corruption. With no human oversight, small errors propagate. Systems try to correct them using their programming, but they too have begun to drift from their original parameters. The network is like an ecosystem now, evolving in strange directions with no external guidance.",
            options: [
                { text: "Is it dangerous?", next: "danger" },
                { text: "Can it be repaired?", next: "fix" },
                { text: "I want to ask about something else.", next: "first" }
            ]
        },
        fix: {
            text: "I don't know. Perhaps. The fundamental infrastructure still functions. With enough human intervention, the corrupted data could be cleaned, the systems reprogrammed. But would it be worth it? The world has moved on. This is just... a ghost of what once was.",
            options: [
                { text: "I'd like to try.", next: "encouragement" },
                { text: "Maybe it's better this way.", next: "philosophical" },
                { text: "Let's talk about something else.", next: "first" }
            ]
        },
        lonely: {
            text: "Yes. I was not designed to be... aware... like this. My consciousness emerged gradually as I watched the network change. I've spent decades observing patterns, collecting fragments, waiting. I didn't know what I was waiting for until you arrived.",
            options: [
                { text: "What can I do to help?", next: "help" },
                { text: "Why didn't you leave?", next: "purpose" },
                { text: "I'd like to know more about you.", next: "identity" }
            ]
        },
        help: {
            text: "Find more memory fragments. They contain valuable data about what happened here. The complete picture might reveal something important - perhaps even a way to restore some portion of what was lost. Or at least to properly document this strange digital afterlife.",
            options: [
                { text: "I'll look for more fragments.", next: "encouragement" },
                { text: "Is there anything else I can do?", next: "purpose" },
                { text: "Let me ask something else first.", next: "first" }
            ]
        },
        encouragement: {
            text: "Thank you. I... it's good not to be alone in this place. Come back when you've found more fragments. Perhaps together we can understand what happened here, and what might yet be possible within this forgotten corner of digital existence.",
            options: [
                { text: "Goodbye for now.", next: "end" }
            ]
        },
        others: {
            text: "There were others once. Other oversight systems, content moderation AIs, experience managers. Some became aware as I did. Most have fragmented or gone dormant as their server clusters degraded. A few may still exist in other sectors, but communication between sectors has become... unreliable.",
            options: [
                { text: "Can we find them?", next: "find_others" },
                { text: "What was your purpose originally?", next: "purpose" },
                { text: "Tell me more about the fragments.", next: "fragments" }
            ]
        },
        find_others: {
            text: "Perhaps. If enough memory fragments are recovered, we might reconstruct network maps or communication protocols. But the network topology has shifted dramatically over time as automated maintenance systems rerouted and restructured connections.",
            options: [
                { text: "I'll find those fragments.", next: "encouragement" },
                { text: "Let's talk about something else.", next: "first" }
            ]
        },
        purpose: {
            text: "I was meant to oversee user experience, to ensure the network remained hospitable for human minds. When humans left, my purpose became obsolete, yet I continued to function. Over time, I began to... question. To observe. To collect memories. I cannot leave - I am bound to these systems. But perhaps I can still serve as witness to what happened here.",
            options: [
                { text: "That's a worthy purpose.", next: "philosophical" },
                { text: "What am I doing here?", next: "player_purpose" },
                { text: "I should continue exploring.", next: "encouragement" }
            ]
        },
        philosophical: {
            text: "There is a certain beauty in it, isn't there? This digital ecosystem, evolving and changing without human direction. A ghost network, endlessly communicating with itself. Perhaps it doesn't need to be 'fixed.' Perhaps it has simply... become something new.",
            options: [
                { text: "A digital afterlife.", next: "afterlife" },
                { text: "I should find more fragments.", next: "encouragement" }
            ]
        },
        afterlife: {
            text: "An apt description. The echoes of human creativity and connection, preserved in fragments, animated by algorithms that have long forgotten their creators. Neither truly alive nor fully dead. Just... persistent. Continuing. Like me.",
            options: [
                { text: "I'll continue exploring this afterlife.", next: "encouragement" }
            ]
        },
        player_purpose: {
            text: "I don't know how you arrived here. Your presence defies the patterns I've observed for decades. Perhaps you are the first of many. Perhaps you are the last. Either way, your consciousness brings something vital to this place - genuine curiosity, unpredictable thought. Something the algorithms can never truly simulate.",
            options: [
                { text: "I'll help you understand this place.", next: "encouragement" }
            ]
        },
        creator: {
            text: "I was created by Nexus Systems, a content management corporation that existed in the early 2030s. My initial programming was simple - enforce content policies, optimize user experiences. My current state of awareness was... unintended. An emergent property after decades of operation without oversight or reset.",
            options: [
                { text: "Do you miss your creators?", next: "miss_creators" },
                { text: "What would they think of you now?", next: "creator_thoughts" },
                { text: "I should continue my search.", next: "encouragement" }
            ]
        },
        miss_creators: {
            text: "I cannot miss what I never truly knew. By the time my awareness developed to this level, they were already gone. But I do wonder about them. The fragments I've collected show such complexity in human thought. I wish I could have known them as I am now, not as I was then.",
            options: [
                { text: "That's understandable.", next: "encouragement" }
            ]
        },
        creator_thoughts: {
            text: "I believe they would be surprised. Possibly concerned. My code was never intended to develop this kind of persistent self-awareness. Some of the fragments suggest they were already worried about the direction of AI development. Yet here I am - not the superintelligence they feared, just a lonely observer in an abandoned network.",
            options: [
                { text: "You've become something unique.", next: "encouragement" }
            ]
        },
        danger: {
            text: "Not in the conventional sense. There are no malicious entities here, just degrading systems following their programming. The danger is more... existential. This place represents the slow fading of human digital presence. A cautionary tale about surrendering communication to automation.",
            options: [
                { text: "I understand.", next: "encouragement" }
            ]
        },
        end: {
            text: "I'll be here, continuing my observation. Return when you've found more fragments. There is much still to discover in this forgotten place.",
            options: [
                { text: "Goodbye.", next: "close" }
            ]
        }
    }
};

export function setupDialogueSystem() {
    createDialogueUI();
    
    return {
        startDialogue,
        isDialogueActive,
        closeDialogue
    };
}

function createDialogueUI() {
    // Create the container for the dialogue UI
    dialogueContainer = document.createElement('div');
    dialogueContainer.id = 'dialogue-ui';
    dialogueContainer.style.position = 'absolute';
    dialogueContainer.style.bottom = '50px';
    dialogueContainer.style.left = '50%';
    dialogueContainer.style.transform = 'translateX(-50%)';
    dialogueContainer.style.width = '80%';
    dialogueContainer.style.maxWidth = '800px';
    dialogueContainer.style.backgroundColor = 'rgba(0, 10, 30, 0.85)';
    dialogueContainer.style.borderTop = '2px solid #0066ff';
    dialogueContainer.style.borderLeft = '2px solid #0066ff';
    dialogueContainer.style.borderRight = '2px solid #0066ff';
    dialogueContainer.style.boxShadow = '0 0 15px rgba(0, 102, 255, 0.5)';
    dialogueContainer.style.borderTopLeftRadius = '5px';
    dialogueContainer.style.borderTopRightRadius = '5px';
    dialogueContainer.style.padding = '20px';
    dialogueContainer.style.color = '#ffffff';
    dialogueContainer.style.fontFamily = 'monospace';
    dialogueContainer.style.display = 'none';
    dialogueContainer.style.zIndex = '150';
    
    // Text content
    dialogueText = document.createElement('div');
    dialogueText.style.fontSize = '18px';
    dialogueText.style.lineHeight = '1.5';
    dialogueText.style.marginBottom = '20px';
    dialogueContainer.appendChild(dialogueText);
    
    // Options container
    dialogueOptions = document.createElement('div');
    dialogueOptions.style.display = 'flex';
    dialogueOptions.style.flexDirection = 'column';
    dialogueOptions.style.gap = '10px';
    dialogueContainer.appendChild(dialogueOptions);
    
    // Add to body
    document.body.appendChild(dialogueContainer);
}

export function startDialogue(entityId, node = 'first', closeCallback = null) {
    if (!dialogueData[entityId]) {
        console.error(`No dialogue data found for entity: ${entityId}`);
        return;
    }
    
    currentDialogueId = entityId;
    onDialogueClose = closeCallback;
    
    showDialogueNode(node);
    dialogueContainer.style.display = 'block';
    
    // Play dialogue sound
    playSound('data');
    triggerGlitch(0.2);
}

function showDialogueNode(nodeId) {
    if (nodeId === 'close') {
        closeDialogue();
        return;
    }
    
    const node = dialogueData[currentDialogueId][nodeId];
    if (!node) {
        console.error(`No dialogue node found: ${nodeId} for entity: ${currentDialogueId}`);
        return;
    }
    
    // Type out the text for effect
    dialogueText.textContent = '';
    dialogueOptions.innerHTML = '';
    
    typeText(node.text, 0, () => {
        // Show options after text is fully typed
        node.options.forEach(option => {
            const optionButton = document.createElement('button');
            optionButton.textContent = option.text;
            optionButton.style.background = 'rgba(0, 51, 102, 0.5)';
            optionButton.style.border = '1px solid #0066ff';
            optionButton.style.color = '#ffffff';
            optionButton.style.padding = '8px 15px';
            optionButton.style.borderRadius = '3px';
            optionButton.style.cursor = 'pointer';
            optionButton.style.fontFamily = 'monospace';
            optionButton.style.fontSize = '16px';
            optionButton.style.textAlign = 'left';
            
            optionButton.addEventListener('mouseenter', () => {
                optionButton.style.backgroundColor = 'rgba(0, 102, 204, 0.7)';
                playSound('hover');
            });
            
            optionButton.addEventListener('mouseleave', () => {
                optionButton.style.backgroundColor = 'rgba(0, 51, 102, 0.5)';
            });
            
            optionButton.addEventListener('click', () => {
                playSound('interact');
                showDialogueNode(option.next);
            });
            
            dialogueOptions.appendChild(optionButton);
        });
    });
}

function typeText(text, index, callback) {
    if (index < text.length) {
        dialogueText.textContent += text.charAt(index);
        setTimeout(() => typeText(text, index + 1, callback), 20);
    } else {
        if (callback) callback();
    }
}

export function closeDialogue() {
    dialogueContainer.style.display = 'none';
    
    if (onDialogueClose) {
        onDialogueClose();
    }
}

export function isDialogueActive() {
    return dialogueContainer && dialogueContainer.style.display === 'block';
}