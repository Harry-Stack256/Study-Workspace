import * as Utils from "../server/utils.ts";
import { expect, test , it , describe, beforeAll , afterAll  } from 'vitest'
import { readStart, classify} from "../server/utils.ts";
import {mkdtemp,writeFile, rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join } from 'node:path'

describe('Utils', () => {
  let tempDir: string;

  beforeAll(async () => {
    tempDir = await mkdtemp(join(tmpdir(), 'utils-test-'));
  });
  afterAll(async()=>{
    await rm(tempDir, { recursive: true, force: true });
  })

  it('detects file without relaying on a file extension', async () => {
    const filePath:string = join(tempDir, 'testfile');
    await writeFile(filePath, 'hello world ')
    expect(await Utils.classify(filePath)).toBe('text');
  })
it('does not classify a .json file as text when it contains a NUL byte ', async () => {
    const filePath:string = join(tempDir, 'fake.json');
    //allocates a null byte file with a .json extension. This shouldn't be classified as text 
    await writeFile(filePath, Buffer.alloc(1))
    expect(await Utils.classify(filePath)).not.toBe('text');
  })
  //Promise should reject with an error object
  it('rejects a missing file ', async () => {
    const filePath:string = join(tempDir, 'missingfile');
    await expect(Utils.readStart(filePath, 100)).rejects.toMatchObject({ code: 'ENOENT' });
  })





  })
 



