export interface StorageProvider {
  /** Persists a binary upload and returns a publicly-fetchable URL. */
  upload(input: { buffer: Buffer; filename: string; contentType: string }): Promise<string>;
}
