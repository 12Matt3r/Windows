import { config } from '../config.js';

export class Reality {
  constructor(composer, postProcessingEffects, scene) {
    this.decay = 0;
    this.currentWorldState = 0;
    this.glitchIntensity = 0;
    this.lastChoice = Date.now();
    this.composer = composer;
    this.postProcessingEffects = postProcessingEffects;
    this.physicsWorld = null;
    this.choiceDialog = null; 
    this.scene = scene; 
  }
  
  update(delta) {
    this.updateDecay(delta);
    this.checkWorldState();
    this.updateVisualEffects();
  }
  
  updateDecay(delta) {
    this.decay += config.realityDecayRate * delta;
    this.glitchIntensity = Math.min(config.maxGlitchIntensity, this.decay);
  }
  
  checkWorldState() {
    if (Date.now() - this.lastChoice > 30000) {
      this.presentChoice();
    }
  }
  
  updateVisualEffects() {
    if (this.postProcessingEffects) {
      if (this.postProcessingEffects.glitchPass) {
        this.postProcessingEffects.glitchPass.goWild = this.decay > 0.5;
      }
      if (this.postProcessingEffects.bloomPass) {
        this.postProcessingEffects.bloomPass.strength = 0.5 + this.decay;
      }
    }
    
    if (this.physicsWorld) {
      this.physicsWorld.gravity.y = -9.82 * Math.pow(config.physicsStabilityRate, this.decay * 100);
    }
    
    if (Math.random() < this.glitchIntensity * 0.1) {
      this.corruptUIText();
    }
  }
  
  presentChoice() {
    this.lastChoice = Date.now();
    
    // Create a surreal choice dialog
    const dialog = document.createElement('div');
    dialog.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: rgba(0,0,0,0.8);
      padding: 20px;
      border: 2px solid #fff;
      color: #fff;
      font-family: monospace;
      z-index: 1000;
    `;
    
    // Create header and paragraph
    const header = document.createElement('h2');
    header.textContent = 'Reality Fracture Detected';
    dialog.appendChild(header);
    
    const paragraph = document.createElement('p');
    paragraph.textContent = 'Choose your path:';
    dialog.appendChild(paragraph);
    
    // Generate two random but meaningful choices
    const choices = this.generateChoices();
    
    // Create buttons with proper event listeners
    const button1 = document.createElement('button');
    button1.textContent = choices[0].text;
    button1.addEventListener('click', () => this.makeChoice(choices[0].id));
    dialog.appendChild(button1);
    
    // Add some space between buttons
    dialog.appendChild(document.createTextNode(' '));
    
    const button2 = document.createElement('button');
    button2.textContent = choices[1].text;
    button2.addEventListener('click', () => this.makeChoice(choices[1].id));
    dialog.appendChild(button2);
    
    // Store reference to the dialog for removal later
    this.choiceDialog = dialog;
    document.body.appendChild(dialog);
  }
  
  generateChoices() {
    const currentState = config.worldStates[this.currentWorldState];
    // Use websim.chat to generate meaningful choices based on current state
    // This is where we could integrate the LLM for dynamic choice generation
    return [
      { id: 'descent', text: 'Embrace the Descent' },
      { id: 'resist', text: 'Resist Reality' }
    ];
  }
  
  makeChoice(choiceId) {
    // Progress to next world state
    this.currentWorldState = (this.currentWorldState + 1) % config.worldStates.length;
    
    // Apply dramatic visual changes using the scene reference directly
    if (this.scene) {
      this.scene.background = new THREE.Color(
        config.colorSchemes[config.worldStates[this.currentWorldState]].sky
      );
    }
    
    // Increase reality decay
    this.decay += 0.1;
    
    // Remove choice dialog
    if (this.choiceDialog && document.body.contains(this.choiceDialog)) {
      document.body.removeChild(this.choiceDialog);
      this.choiceDialog = null;
    }
    
    // If we've reached the final state, trigger game end
    if (this.currentWorldState === config.worldStates.length - 1) {
      this.endGame();
    }
  }
  
  endGame() {
    // Dramatic final sequence
    this.decay = 1;
    if (this.postProcessingEffects && this.postProcessingEffects.glitchPass) {
      this.postProcessingEffects.glitchPass.goWild = true;
    }
    
    // After a delay, show end message and trigger self-destruction
    setTimeout(() => {
      const endMessage = document.createElement('div');
      endMessage.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        color: #fff;
        font-family: monospace;
        font-size: 24px;
        text-align: center;
        z-index: 1000;
      `;
      endMessage.textContent = 'You never woke up.';
      document.body.appendChild(endMessage);
      
      // Simulate code corruption
      setTimeout(() => {
        document.body.innerHTML = '<pre style="color: white; font-family: monospace;">MEMORY CORRUPTED\nSESSION TERMINATED\n\n[DATA EXPUNGED]</pre>';
      }, 5000);
    }, 3000);
  }
  
  corruptUIText() {
    const elements = document.querySelectorAll('.player-name, #speed-text, #acceleration-text, #distance-text');
    elements.forEach(el => {
      if (Math.random() < this.glitchIntensity) {
        const text = el.textContent;
        let corrupted = '';
        for (let i = 0; i < text.length; i++) {
          if (Math.random() < this.glitchIntensity * 0.2) {
            corrupted += config.glitchChars[Math.floor(Math.random() * config.glitchChars.length)];
          } else {
            corrupted += text[i];
          }
        }
        el.textContent = corrupted;
      }
    });
  }
}