import * as Utils from "../server/utils.ts";


Utils.classify('C:\\Users\\harri\\Downloads\\PhotoApp\\test\\test.jpg')
  .then(kind => {
    console.log(`File kind: ${kind}`);
  });