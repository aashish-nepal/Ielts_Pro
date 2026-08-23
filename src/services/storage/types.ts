export interface StorageProvider {
  /** Persists a binary upload and returns a publicly-fetchable URL. */
  upload(input: {
    buffer: Buffer;
    filename: string;
    contentType: string;
    /** Logical grouping for the file (e.g. "recordings", "audio"). Defaults to "recordings". */
    folder?: string;
  }): Promise<string>;
}
