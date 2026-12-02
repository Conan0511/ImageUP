/// <reference types="vite/client" />

declare module 'onnxruntime-web' {
  export interface Tensor {
    readonly data: Float32Array | Uint8Array | Int32Array;
    readonly dims: readonly number[];
    dispose?: () => void;
  }
  export const Tensor: {
    new (type: string, data: Float32Array, dims: readonly number[]): Tensor;
  };
  export interface InferenceSession {
    readonly inputNames: readonly string[];
    readonly outputNames: readonly string[];
    run(feeds: Record<string, Tensor>): Promise<Record<string, Tensor>>;
    release?: () => Promise<void>;
  }
  export const InferenceSession: {
    create(
      buffer: Uint8Array | ArrayBuffer,
      options?: {
        executionProviders?: string[];
        graphOptimizationLevel?: string;
      }
    ): Promise<InferenceSession>;
  };
  export const env: {
    wasm: {
      wasmPaths?: string | Record<string, string>;
      numThreads?: number;
    };
    logLevel?: string;
  };
}

declare module 'onnxruntime-web/webgpu' {
  export * from 'onnxruntime-web';
}

declare module 'onnxruntime-web/wasm' {
  export * from 'onnxruntime-web';
}
