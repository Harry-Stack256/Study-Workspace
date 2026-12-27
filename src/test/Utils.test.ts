import * as Utils from "../server/utils.ts";
import { expect, test } from 'vitest'
import {writeNullByteFile, readStart, classify} from "../server/utils.ts";


try{

test('testing a text based file', async () =>  {``
  expect(await Utils.classify('C:\\Users\\harri\\Downloads\\response.json')).toBe('text')
})

test('testing a document file', async () =>  {``
  expect(await Utils.classify('C:\\Users\\harri\\Downloads\\test2.pdf')).toBe('document')
})

test('testing a video file', async () =>  {``
  expect(await Utils.classify('C:\\Users\\harri\\Videos\\Screen Recordings\\Screen Recording 2026-12-04 212855.mp4')).toBe('video')
})


test('testing a image file', async () =>  {``
  expect(await Utils.classify('C:\\Users\\harri\\OneDrive\\Pictures\\Screenshots\\Screenshot 2026-04-19 174718.png')).toBe('image')

})


test('testing a audio file', async () =>  {``
  expect(await Utils.classify('C:\\Users\\harri\\Downloads\\alex_jauk-army-marching-steps-ambience-noise-442715.mp3')).toBe('audio')
  
})

test('testing a unknown file', async () =>  {
  const fileWithNullByte =  await writeNullByteFile('C:\\Users\\harri\\Downloads\\nullbytefile');
  
  
  ``
  expect(await Utils.classify('C:\\Users\\harri\\Downloads\\nullbytefile')).toBe('unknown')
  
})


}catch (error) {
  console.error('Error classifying file:', error);
}
try{
const buffer = await Utils.readStart('C:\\Users\\harri\\Downloads\\response.json', 100);
console.log(buffer.length);
}catch (error) {
  console.error('Error reading file:', error);
}