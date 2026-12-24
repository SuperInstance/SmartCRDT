/**
 * PHEIntentEncoder - Intent Encoder with Partially Homomorphic Encryption
 *
 * This module extends IntentEncoder to support PHE (Paillier) encryption
 * of intent vectors before transmission to cloud services.
 *
 * ## Architecture
 *
 * The encoding pipeline with PHE:
 *
 * 1. **Embedding Generation**: OpenAI text-embedding-3-small (1536 dimensions)
 * 2. **Dimensionality Reduction**: PCA projection (1536 → 768)
 * 3. **Differential Privacy**: Gaussian mechanism (ε-DP)
 * 4. **Normalization**: L2 normalization to unit sphere
 * 5. **PHE Encryption**: Encrypt each dimension with Paillier
 *
 * ## Limits
 *
 * - The query itself goes to the embedding service in step 1. Encryption protects the
 *   vector afterwards, not the query. Use a local embedding service if it may not leave.
 * - `encrypted.intent` is the plaintext. Send `encrypted.encrypted` and the public key only.
 * - Encryption takes seconds per query (768 powers modulo a 4096-bit number).
 *
 * ## Security Properties
 *
 * - **Semantic Security**: IND-CPA secure under Paillier
 * - **Additive Homomorphism**: Enable computation on encrypted embeddings
 * - **Layered Privacy**: ε-DP + PHE for defense in depth
 *
 * ## Usage
 *
 * ```typescript
 * import { PHEIntentEncoder } from '@lsi/privacy/phe';
 *
 * const encoder = new PHEIntentEncoder({
 *   openaiKey: process.env.OPENAI_API_KEY,
 *   enablePHE: true,
 *   keySize: 2048
 * });
 *
 * await encoder.initialize();
 *
 * // Generate key pair
 * const keyPair = await encoder.generateKeyPair();
 *
 * // Encode with encryption
 * const result = await encoder.encode("What is the weather?");
 *
 * // result.encrypted contains encrypted vector
 * // result.intent contains plaintext intent
 * ```
 *
 * @packageDocumentation
 */

import { IntentEncoder } from "../intention/IntentEncoder.js";
import { IntentVector, IntentEncoderConfig } from "@lsi/protocol";

import {
  PHE,
  encryptedCosineSimilarity,
  DEFAULT_KEY_SIZE,
  DEFAULT_PRECISION,
  type EncryptedEmbedding,
  type PaillierPublicKey,
  type PaillierPrivateKey,
  type PaillierKeyPair,
} from "../phe.js";

/**
 * Configuration for PHEIntentEncoder
 */
export interface PHEIntentEncoderConfig extends IntentEncoderConfig {
  /** Enable PHE encryption (default: false for backward compatibility) */
  enablePHE?: boolean;
  /** PHE key size (default: 2048) */
  keySize?: number;
  /** PHE precision for float encoding (default: 1000000) */
  precision?: number;
  /** Pre-generated key pair (optional, will generate if not provided) */
  keyPair?: PaillierKeyPair;
}

/**
 * Encrypted intent vector
 *
 * Contains both the encrypted vector (for cloud transmission)
 * and the plaintext intent (for local use).
 */
export interface EncryptedIntentVector {
  /** Encrypted embedding using PHE */
  encrypted: EncryptedEmbedding;
  /** Public key used for encryption */
  publicKey: PaillierPublicKey;
  /** Original intent vector (for reference, not to be transmitted) */
  intent: IntentVector;
}

/**
 * Result of PHE encode operation
 */
export interface PHEEncodeResult {
  /** Encrypted intent vector (if PHE enabled) */
  encrypted?: EncryptedIntentVector;
  /** Plaintext intent vector (always available) */
  intent: IntentVector;
  /** Whether PHE encryption was applied */
  isEncrypted: boolean;
  /** Time spent on encryption (ms) */
  encryptionTime: number;
}

/**
 * PHEIntentEncoder - Intent encoder with optional homomorphic encryption
 *
 * Provides privacy-preserving intent encoding with layered privacy guarantees:
 * - ε-differential privacy for statistical privacy
 * - Paillier PHE for computational privacy
 *
 * ## Privacy Layers
 *
 * 1. **Dimensionality Reduction**: Loses information (1536 → 768)
 * 2. **ε-DP Noise**: Adds calibrated Gaussian noise
 * 3. **PHE Encryption**: Encrypts each dimension individually
 *
 * ## Key Management
 *
 * The encoder manages key pair generation and storage:
 * - Public key: Shared with cloud service
 * - Private key: Kept local for decryption
 * - Keys can be pre-generated or auto-generated on first use
 *
 * @example
 * ```typescript
 * const encoder = new PHEIntentEncoder({
 *   openaiKey: process.env.OPENAI_API_KEY,
 *   enablePHE: true,
 *   keySize: 2048,
 *   epsilon: 1.0
 * });
 *
 * await encoder.initialize();
 *
 * // Generate key pair (or use auto-generated)
 * const keyPair = await encoder.generateKeyPair();
 *
 * // Encode query
 * const result = await encoder.encode("What is the capital of France?");
 *
 * if (result.isEncrypted) {
 *   console.log('Encrypted dimensions:', result.encrypted!.encrypted.dimensions);
 *   console.log('Public key size:', result.encrypted!.publicKey.bitLength);
 * }
 * ```
 */
export class PHEIntentEncoder {
  private baseEncoder: IntentEncoder;
  private phe: PHE;
  private enablePHE: boolean;
  private keyPair: PaillierKeyPair | null;
  private initialized: boolean = false;

  /**
   * Create a new PHEIntentEncoder
   *
   * @param config - Configuration options
   */
  constructor(config: PHEIntentEncoderConfig = {}) {
    const { enablePHE, keySize, precision, keyPair, ...baseConfig } = config;

    this.baseEncoder = new IntentEncoder(baseConfig);
    this.enablePHE = enablePHE ?? false;
    this.phe = new PHE({
      keySize: keySize ?? DEFAULT_KEY_SIZE,
      precision: precision ?? DEFAULT_PRECISION,
    });
    this.keyPair = keyPair ?? null;
  }

  /**
   * Initialize the encoder
   *
   * Initializes the base encoder and optionally generates PHE keys.
   */
  async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }

    await this.baseEncoder.initialize();

    if (this.enablePHE && !this.keyPair) {
      this.keyPair = await this.phe.generateKeyPair();
    }

    this.initialized = true;
  }

  /**
   * Generate a new PHE key pair
   *
   * Can be called to explicitly generate keys or refresh existing keys.
   *
   * @param keySize - Optional key size override
   * @returns Public and private keys
   */
  async generateKeyPair(keySize?: number): Promise<PaillierKeyPair> {
    this.keyPair = await this.phe.generateKeyPair(keySize);
    return this.keyPair;
  }

  /**
   * Get the current public key
   *
   * Returns the public key for sharing with cloud services.
   *
   * @returns Public key (or null if not generated)
   */
  getPublicKey(): PaillierPublicKey | null {
    return this.keyPair?.publicKey ?? null;
  }

  /**
   * Get the current private key
   *
   * Returns the private key for local decryption.
   *
   * @returns Private key (or null if not generated)
   */
  getPrivateKey(): PaillierPrivateKey | null {
    return this.keyPair?.privateKey ?? null;
  }

  /**
   * Set a pre-generated key pair
   *
   * Allows using externally generated keys.
   *
   * @param keyPair - Key pair to use
   */
  setKeyPair(keyPair: PaillierKeyPair): void {
    this.keyPair = keyPair;
  }

  /**
   * Encode a query with optional PHE encryption
   *
   * If PHE is enabled, returns both encrypted and plaintext intent.
   * If PHE is disabled, returns only plaintext intent.
   *
   * @param query - Text query to encode
   * @param epsilon - Privacy parameter (default: from config)
   * @returns Encoding result
   */
  async encode(query: string, epsilon?: number): Promise<PHEEncodeResult> {
    if (!this.initialized) {
      await this.initialize();
    }

    // Step 1: Generate plaintext intent using base encoder
    const intent = await this.baseEncoder.encode(query, epsilon);

    // Step 2: Encrypt it
    if (this.enablePHE) {
      if (!this.keyPair) {
        throw new Error("No public key available for encryption");
      }
      const { publicKey } = this.keyPair;
      const encryptStart = performance.now();
      const encrypted = this.phe.encrypt(intent.vector, publicKey);

      return {
        encrypted: { encrypted, publicKey, intent },
        intent,
        isEncrypted: true,
        encryptionTime: performance.now() - encryptStart,
      };
    }

    return {
      intent,
      isEncrypted: false,
      encryptionTime: 0,
    };
  }

  /**
   * Encode multiple queries in batch
   *
   * @param queries - Array of text queries
   * @param epsilon - Privacy parameter
   * @returns Array of encoding results
   */
  async encodeBatch(
    queries: string[],
    epsilon?: number
  ): Promise<PHEEncodeResult[]> {
    const results: PHEEncodeResult[] = [];

    for (const query of queries) {
      const result = await this.encode(query, epsilon);
      results.push(result);
    }

    return results;
  }

  /**
   * Decrypt an encrypted intent vector
   *
   * @param encrypted - Encrypted intent vector
   * @returns Decrypted intent vector
   */
  decrypt(encrypted: EncryptedIntentVector): IntentVector {
    if (!this.keyPair) {
      throw new Error("No private key available for decryption");
    }

    const decryptedVector = this.phe.decrypt(encrypted.encrypted, this.keyPair.privateKey);

    return {
      vector: decryptedVector,
      epsilon: encrypted.intent.epsilon,
      model: encrypted.intent.model,
      latency: encrypted.intent.latency,
      satisfiesDP: encrypted.intent.satisfiesDP,
    };
  }

  /**
   * Compute homomorphic addition of two encrypted intents
   *
   * Enc(a) * Enc(b) = Enc(a + b)
   *
   * @param a - First encrypted intent
   * @param b - Second encrypted intent
   * @returns Encrypted sum
   */
  addEncrypted(a: EncryptedIntentVector, b: EncryptedIntentVector): EncryptedIntentVector {
    if (a.publicKey.n !== b.publicKey.n) {
      throw new Error("Cannot add: different public keys");
    }

    const sum = this.phe.addEncrypted(a.encrypted, b.encrypted);

    return {
      encrypted: sum,
      publicKey: a.publicKey,
      intent: {
        // Create a synthetic intent for reference
        vector: new Float32Array(a.intent.vector.length),
        epsilon: Math.max(a.intent.epsilon, b.intent.epsilon),
        model: a.intent.model,
        latency: 0,
        satisfiesDP: true,
      },
    };
  }

  /**
   * Compute scalar multiplication of encrypted intent
   *
   * Enc(a)^k = Enc(k * a)
   *
   * @param encrypted - Encrypted intent
   * @param scalar - Scalar multiplier
   * @returns Encrypted scaled intent
   */
  scalarMultiply(encrypted: EncryptedIntentVector, scalar: number): EncryptedIntentVector {
    const scaled = this.phe.scalarMultiply(encrypted.encrypted, scalar);

    return {
      encrypted: scaled,
      publicKey: encrypted.publicKey,
      intent: {
        vector: new Float32Array(encrypted.intent.vector.length),
        epsilon: encrypted.intent.epsilon,
        model: encrypted.intent.model,
        latency: 0,
        satisfiesDP: true,
      },
    };
  }

  /**
   * Compute encrypted cosine similarity
   *
   * Note: Requires intermediate decryption due to PHE limitations.
   * For full privacy-preserving similarity, use FHE or secure MPC.
   *
   * @param a - First encrypted intent
   * @param b - Second encrypted intent
   * @returns Cosine similarity
   */
  encryptedCosineSimilarity(a: EncryptedIntentVector, b: EncryptedIntentVector): number {
    if (!this.keyPair) {
      throw new Error("No private key available for similarity computation");
    }

    return encryptedCosineSimilarity(a.encrypted, b.encrypted, this.keyPair.privateKey);
  }

  /**
   * Get statistics about PHE operations
   */
  getPHEStats() {
    return this.phe.getStats();
  }

  /**
   * Reset PHE statistics
   */
  resetPHEStats(): void {
    this.phe.resetStats();
  }

  /**
   * Shutdown the encoder
   */
  async shutdown(): Promise<void> {
    await this.baseEncoder.shutdown();
    this.initialized = false;
  }
}
