// Coordinates are measured on a normalized 300 × 300 view of each CAD
// export. Each row describes the front face, the cutout around the insert,
// then (where present) the narrower upper face and the wood niche.
const straight = {
  brez: [[58,186,9,2,277,290], [74,169,170,174,222,228]],
  desno: [[37,165,9,3,278,291], [53,148,171,175,223,229]],
  levo: [[102,235,7,1,285,299], [117,216,175,179,229,235]],
  spodaj: [[62,187,0,0,280,294], [77,169,162,166,216,222], null, [78,169,242,248]],
};
const corner = {
  brez: [[68,186,6,1,275,287], [85,186,166,171,221,226]],
  desno: [[62,168,11,5,265,275], [77,168,162,166,211,217]],
  levo: [[104,200,6,2,269,280], [118,200,162,166,211,216]],
};
const ledge = {
  brez: [[58,186,14,8,277,290], straight.brez[1], [68,193,102,105]],
  desno: [[57,182,9,3,266,279], [72,165,162,166,214,220], [66,189,96,99]],
  levo: [[94,208,23,20,272,283], [108,193,171,175,220,225], [102,214,108,112]],
  spodaj: [[61,193,20,15,278,290], [77,175,164,168,208,214], [71,200,114,117], [77,177,237,244]],
};
const cornerLedge = {
  brez: [[68,186,11,7,275,287], corner.brez[1], [78,193,100,103]],
  desno: [[42,160,12,7,276,288], [59,160,167,171,223,229], [53,168,101,104]],
  levo: [[87,204,12,7,276,288], [104,204,167,171,222,228], [98,211,101,104]],
  spodaj: [[68,186,11,7,275,287], corner.brez[1], [78,193,100,103], [85,169,236,242]],
};
const three = {
  brez: [[77,181,6,1,275,287], [77,181,166,170,221,227]],
  desno: [[50,150,9,4,279,290], [50,150,169,173,222,228]],
  levo: [[141,233,12,5,275,285], [141,233,168,173,222,228]],
};

export function facade({ type, shape, wood, vents }) {
  const withShelf = shape === "polica";
  if (type === "vogalni") return (withShelf ? cornerLedge : corner)[wood];
  if (type === "tristranski") {
    if (vents === "vidni") return three[wood];
    if (wood === "brez") return [[75,179,0,0,281,293], [75,179,166,170,222,229]];
    if (wood === "desno") return [[53,150,0,0,277,287], [53,150,165,169,218,224]];
    return [[135,225,12,5,276,287], [135,225,168,172,221,228]];
  }
  if (!withShelf) return straight[wood];
  if (wood === "desno" && vents === "vidni") {
    return [[66,182,24,22,272,283], [80,167,173,176,223,228], [74,188,109,113]];
  }
  return ledge[wood];
}
