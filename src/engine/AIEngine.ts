/**
 * AI Engine using TensorFlow.js
 * Provides basic ML capabilities for desktop assistance
 */

import * as tf from '@tensorflow/tfjs';

export interface IntentPrediction {
  intent: string;
  confidence: number;
  entities: string[];
}

class AIEngine {
  private model: tf.LayersModel | null = null;
  private vocabulary: Map<string, number> = new Map();
  private isInitialized = false;

  // Intent categories
  private intents = [
    'open_application',
    'search_files',
    'system_info',
    'help',
    'organize',
    'history',
    'unknown',
  ];

  /**
   * Initialize AI engine with a simple model
   */
  async initialize(): Promise<boolean> {
    try {
      // Build vocabulary from common commands
      this.buildVocabulary();

      // Create a simple sequential model for intent classification
      this.model = tf.sequential({
        layers: [
          tf.layers.dense({
            inputShape: [this.vocabulary.size],
            units: 64,
            activation: 'relu',
          }),
          tf.layers.dropout({ rate: 0.2 }),
          tf.layers.dense({
            units: 32,
            activation: 'relu',
          }),
          tf.layers.dense({
            units: this.intents.length,
            activation: 'softmax',
          }),
        ],
      });

      // Compile the model
      this.model.compile({
        optimizer: tf.train.adam(0.001),
        loss: 'categoricalCrossentropy',
        metrics: ['accuracy'],
      });

      // Pre-train with synthetic data
      await this.preTrainModel();

      this.isInitialized = true;
      console.log('AI Engine initialized with TensorFlow.js');

      return true;
    } catch (error) {
      console.error('Failed to initialize AI Engine:', error);
      return false;
    }
  }

  /**
   * Build vocabulary from common words
   */
  private buildVocabulary(): void {
    const commonWords = [
      'open',
      'launch',
      'start',
      'run',
      'find',
      'search',
      'locate',
      'file',
      'folder',
      'document',
      'program',
      'application',
      'game',
      'browser',
      'internet',
      'email',
      'chat',
      'system',
      'info',
      'information',
      'help',
      'how',
      'what',
      'organize',
      'clean',
      'sort',
      'history',
      'time',
      'previous',
      'earlier',
      'desktop',
      'workspace',
    ];

    commonWords.forEach((word, index) => {
      this.vocabulary.set(word, index);
    });
  }

  /**
   * Pre-train model with synthetic data
   */
  private async preTrainModel(): Promise<void> {
    if (!this.model) return;

    // Create synthetic training data
    const trainingExamples = [
      { text: 'open game library', intent: 0 },
      { text: 'launch browser', intent: 0 },
      { text: 'start email', intent: 0 },
      { text: 'find files', intent: 1 },
      { text: 'search documents', intent: 1 },
      { text: 'locate folder', intent: 1 },
      { text: 'system info', intent: 2 },
      { text: 'what is system', intent: 2 },
      { text: 'help me', intent: 3 },
      { text: 'how to', intent: 3 },
      { text: 'organize desktop', intent: 4 },
      { text: 'clean files', intent: 4 },
      { text: 'show history', intent: 5 },
      { text: 'previous state', intent: 5 },
    ];

    const xs = trainingExamples.map((ex) => this.textToVector(ex.text));
    const ys = trainingExamples.map((ex) => {
      const arr = new Array(this.intents.length).fill(0);
      arr[ex.intent] = 1;
      return arr;
    });

    const xsTensor = tf.tensor2d(xs);
    const ysTensor = tf.tensor2d(ys);

    // Train for a few epochs
    await this.model.fit(xsTensor, ysTensor, {
      epochs: 10,
      batchSize: 4,
      verbose: 0,
    });

    xsTensor.dispose();
    ysTensor.dispose();
  }

  /**
   * Convert text to vector using bag-of-words
   */
  private textToVector(text: string): number[] {
    const vector = new Array(this.vocabulary.size).fill(0);
    const words = text.toLowerCase().split(' ');

    words.forEach((word) => {
      const index = this.vocabulary.get(word);
      if (index !== undefined) {
        vector[index] = 1;
      }
    });

    return vector;
  }

  /**
   * Predict intent from user input
   */
  async predictIntent(userInput: string): Promise<IntentPrediction> {
    if (!this.model || !this.isInitialized) {
      // Fallback to pattern matching if model not ready
      return this.fallbackPatternMatch(userInput);
    }

    try {
      const vector = this.textToVector(userInput);
      const inputTensor = tf.tensor2d([vector]);

      const prediction = this.model.predict(inputTensor) as tf.Tensor;
      const probabilities = await prediction.data();

      inputTensor.dispose();
      prediction.dispose();

      // Get highest confidence intent
      let maxConfidence = 0;
      let maxIndex = 0;

      probabilities.forEach((prob, index) => {
        if (prob > maxConfidence) {
          maxConfidence = prob;
          maxIndex = index;
        }
      });

      return {
        intent: this.intents[maxIndex],
        confidence: maxConfidence,
        entities: this.extractEntities(userInput),
      };
    } catch (error) {
      console.error('Prediction error:', error);
      return this.fallbackPatternMatch(userInput);
    }
  }

  /**
   * Fallback pattern matching
   */
  private fallbackPatternMatch(input: string): IntentPrediction {
    const lowerInput = input.toLowerCase();

    if (lowerInput.includes('open') || lowerInput.includes('launch')) {
      return { intent: 'open_application', confidence: 0.8, entities: [] };
    }
    if (lowerInput.includes('find') || lowerInput.includes('search')) {
      return { intent: 'search_files', confidence: 0.8, entities: [] };
    }
    if (lowerInput.includes('system') || lowerInput.includes('info')) {
      return { intent: 'system_info', confidence: 0.8, entities: [] };
    }
    if (lowerInput.includes('help')) {
      return { intent: 'help', confidence: 0.8, entities: [] };
    }
    if (lowerInput.includes('organize') || lowerInput.includes('clean')) {
      return { intent: 'organize', confidence: 0.8, entities: [] };
    }
    if (lowerInput.includes('history') || lowerInput.includes('time')) {
      return { intent: 'history', confidence: 0.8, entities: [] };
    }

    return { intent: 'unknown', confidence: 0.5, entities: [] };
  }

  /**
   * Extract entities from user input
   */
  private extractEntities(input: string): string[] {
    const entities: string[] = [];
    const lowerInput = input.toLowerCase();

    const entityKeywords = [
      'game',
      'browser',
      'email',
      'chat',
      'file',
      'folder',
      'document',
    ];

    entityKeywords.forEach((keyword) => {
      if (lowerInput.includes(keyword)) {
        entities.push(keyword);
      }
    });

    return entities;
  }

  /**
   * Get model info
   */
  getModelInfo(): {
    isInitialized: boolean;
    vocabularySize: number;
    intents: string[];
  } {
    return {
      isInitialized: this.isInitialized,
      vocabularySize: this.vocabulary.size,
      intents: this.intents,
    };
  }

  /**
   * Dispose resources
   */
  dispose(): void {
    if (this.model) {
      this.model.dispose();
      this.model = null;
    }
    this.isInitialized = false;
  }
}

export const aiEngine = new AIEngine();
