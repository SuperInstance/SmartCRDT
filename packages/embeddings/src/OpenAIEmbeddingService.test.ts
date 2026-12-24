import { describe, expect, it } from "vitest";
import { OpenAIEmbeddingService } from "./OpenAIEmbeddingService.js";
import { OpenAIEmbeddingService as CascadeEmbeddingService } from "../../cascade/src/refiner/OpenAIEmbeddingService.js";

const cosine = (a: Float32Array, b: Float32Array) => {
  let [dot, sizeA, sizeB] = [0, 0, 0];
  a.forEach((value, i) => {
    dot += value * b[i];
    sizeA += value ** 2;
    sizeB += b[i] ** 2;
  });
  return dot / Math.sqrt(sizeA * sizeB);
};

describe.each([
  ["embeddings", OpenAIEmbeddingService],
  ["cascade", CascadeEmbeddingService],
])("the offline embeddings of %s", (_name, Service) => {
  // The semantic cache takes queries above 0.85 for the same question
  it("should not make unrelated texts look alike", async () => {
    const service = new Service({ apiKey: "", enableFallback: true });
    const vectors: Float32Array[] = [];
    for (let i = 0; i < 60; i++) {
      vectors.push((await service.embed(`${["Bake", "Fix", "Find"][i % 3]} item ${i * 37}`)).embedding);
    }

    let most = -1;
    vectors.forEach((a, i) => vectors.slice(0, i).forEach(b => (most = Math.max(most, cosine(a, b)))));
    expect(most).toBeLessThan(0.85);
  });
});
