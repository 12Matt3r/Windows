export function setupControls() {
  const controls = {
    actions: {
      accelerate: false,
      brake: false,
      left: false,
      right: false,
    },
    joystick: null,
    update: function() {
      // Handle mobile joystick controls if they exist
      if (this.joystick) {
        this.updateJoystickControls();
      }
    },
    updateJoystickControls: function() {
      // Process joystick data if it exists
      if (this.joystick && this.joystick.nipples && this.joystick.nipples.length > 0) {
        const joystick = this.joystick.nipples[0];
        if (joystick.data && joystick.data.angle) {
          const angle = joystick.data.angle.radian;
          const force = joystick.data.force;
          
          // Reset actions
          this.actions.accelerate = false;
          this.actions.brake = false;
          this.actions.left = false;
          this.actions.right = false;
          
          // Apply based on direction
          if (force > 0.1) {
            if (angle > Math.PI * 1.75 || angle < Math.PI * 0.25) {
              this.actions.accelerate = true;
            } else if (angle > Math.PI * 0.75 && angle < Math.PI * 1.25) {
              this.actions.brake = true;
            }
            
            if (angle > Math.PI * 0.25 && angle < Math.PI * 0.75) {
              this.actions.right = true;
            } else if (angle > Math.PI * 1.25 && angle < Math.PI * 1.75) {
              this.actions.left = true;
            }
          }
        }
      }
    }
  };

  setupKeyboardControls(controls);
  setupMobileControls(controls);
  
  return controls;
}

function setupKeyboardControls(controls) {
  document.addEventListener("keydown", (event) => {
    switch (event.code) {
      case "ArrowUp":
      case "KeyW":
        controls.actions.accelerate = true;
        break;
      case "ArrowDown":
      case "KeyS":
        controls.actions.brake = true;
        break;
      case "ArrowLeft":
      case "KeyA":
        controls.actions.left = true;
        break;
      case "ArrowRight":
      case "KeyD":
        controls.actions.right = true;
        break;
      case "KeyF":
        controls.flipCar && controls.flipCar();
        break;
    }
  });

  document.addEventListener("keyup", (event) => {
    switch (event.code) {
      case "ArrowUp":
      case "KeyW":
        controls.actions.accelerate = false;
        break;
      case "ArrowDown":
      case "KeyS":
        controls.actions.brake = false;
        break;
      case "ArrowLeft":
      case "KeyA":
        controls.actions.left = false;
        break;
      case "ArrowRight":
      case "KeyD":
        controls.actions.right = false;
        break;
    }
  });
}

function setupMobileControls(controls) {
  if (!isMobile()) return;
  
  const joystickZone = document.getElementById('joystick-zone');
  controls.joystick = nipplejs.create({
    zone: joystickZone,
    mode: 'static',
    position: { left: '50%', top: '50%' },
    color: 'white',
    size: 120
  });
  
  setupJoystickEvents(controls);
  createMobileFlipButton(controls);
}

function isMobile() {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

function setupJoystickEvents(controls) {
  controls.joystick.on('move', (event, data) => {
    // Joystick data will be processed in the update method
  });
  
  controls.joystick.on('end', () => {
    controls.actions.accelerate = false;
    controls.actions.brake = false;
    controls.actions.left = false;
    controls.actions.right = false;
  });
}

function createMobileFlipButton(controls) {
  const flipButton = document.createElement('button');
  flipButton.textContent = 'Flip Car';
  flipButton.style.cssText = `
    position: fixed;
    bottom: 180px;
    left: 20px;
    padding: 10px;
    background: rgba(255, 255, 255, 0.5);
    border-radius: 5px;
    z-index: 3;
  `;
  document.body.appendChild(flipButton);
  
  flipButton.addEventListener('touchstart', () => {
    controls.flipCar && controls.flipCar();
  });
}