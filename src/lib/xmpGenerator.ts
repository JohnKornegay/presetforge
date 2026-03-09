import type { LightroomParams } from '@/types';

const HUE_NAMES = ['Red', 'Orange', 'Yellow', 'Green', 'Aqua', 'Blue', 'Purple', 'Magenta'] as const;

function signed(n: number): string {
  return n >= 0 ? `+${n}` : `${n}`;
}

function signedFloat(n: number, decimals = 2): string {
  const fixed = Math.abs(n).toFixed(decimals);
  return n >= 0 ? `+${fixed}` : `-${fixed}`;
}

export function generateXmp(params: LightroomParams): string {
  const {
    temperature, tint, exposure, contrast,
    highlights, shadows, whites, blacks, vibrance, saturation,
    hslHue, hslSaturation, hslLuminance,
    shadowHue, shadowSat, midtoneHue, midtoneSat,
    highlightHue, highlightSat, colorGradingBlending, colorGradingBalance,
    toneCurve,
  } = params;

  const hslHueLines = HUE_NAMES.map(
    (n) => `    crs:HueAdjustment${n}="${signed(hslHue[n] ?? 0)}"`
  ).join('\n');

  const hslSatLines = HUE_NAMES.map(
    (n) => `    crs:SaturationAdjustment${n}="${signed(hslSaturation[n] ?? 0)}"`
  ).join('\n');

  const hslLumLines = HUE_NAMES.map(
    (n) => `    crs:LuminanceAdjustment${n}="${signed(hslLuminance[n] ?? 0)}"`
  ).join('\n');

  const grayMixerLines = HUE_NAMES.map(
    (n) => `    crs:GrayMixer${n}="0"`
  ).join('\n');

  const curveLis = toneCurve
    .map((pt) => `       <rdf:li>${pt.input}, ${pt.output}</rdf:li>`)
    .join('\n');

  return `<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/" x:xmptk="Adobe XMP Core 7.0-c000 1.000000, 0.000000000 ">
 <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
  <rdf:Description rdf:about=""
    xmlns:crs="http://ns.adobe.com/camera-raw-settings/1.0/"
    crs:Version="15.4"
    crs:ProcessVersion="11.0"
    crs:WhiteBalance="Custom"
    crs:Temperature="${temperature}"
    crs:Tint="${signed(tint)}"
    crs:Exposure2012="${signedFloat(exposure)}"
    crs:Contrast2012="${signed(contrast)}"
    crs:Highlights2012="${signed(highlights)}"
    crs:Shadows2012="${signed(shadows)}"
    crs:Whites2012="${signed(whites)}"
    crs:Blacks2012="${signed(blacks)}"
    crs:Clarity2012="0"
    crs:Dehaze="0"
    crs:Vibrance="${signed(vibrance)}"
    crs:Saturation="${signed(saturation)}"
    crs:ParametricShadows="0"
    crs:ParametricDarks="0"
    crs:ParametricLights="0"
    crs:ParametricHighlights="0"
    crs:ParametricShadowSplit="25"
    crs:ParametricMidtoneSplit="50"
    crs:ParametricHighlightSplit="75"
    crs:Sharpness="40"
    crs:SharpenRadius="+1.0"
    crs:SharpenDetail="25"
    crs:SharpenEdgeMasking="0"
    crs:LuminanceSmoothing="0"
    crs:ColorNoiseReduction="25"
    crs:ColorNoiseReductionDetail="50"
    crs:ColorNoiseReductionSmoothness="50"
${hslHueLines}
${hslSatLines}
${hslLumLines}
${grayMixerLines}
    crs:ColorGradeShadowHue="${shadowHue}"
    crs:ColorGradeShadowSat="${shadowSat}"
    crs:ColorGradeMidtoneHue="${midtoneHue}"
    crs:ColorGradeMidtoneSat="${midtoneSat}"
    crs:ColorGradeHighlightHue="${highlightHue}"
    crs:ColorGradeHighlightSat="${highlightSat}"
    crs:ColorGradeGlobalHue="0"
    crs:ColorGradeGlobalSat="0"
    crs:ColorGradeBlending="${colorGradingBlending}"
    crs:ColorGradeBalance="${colorGradingBalance}"
    crs:AutoLateralCA="0"
    crs:LensProfileEnable="0"
    crs:VignetteAmount="0"
    crs:ShadowTint="0"
    crs:RedHue="0"
    crs:RedSaturation="0"
    crs:GreenHue="0"
    crs:GreenSaturation="0"
    crs:BlueHue="0"
    crs:BlueSaturation="0"
    crs:ConvertToGrayscale="False"
    crs:ToneCurveName2012="Custom"
    crs:CameraProfile="Adobe Standard"
    crs:HasSettings="True"
  >
   <crs:ToneCurvePV2012>
    <rdf:Seq>
${curveLis}
    </rdf:Seq>
   </crs:ToneCurvePV2012>
   <crs:ToneCurvePV2012Red>
    <rdf:Seq>
     <rdf:li>0, 0</rdf:li>
     <rdf:li>255, 255</rdf:li>
    </rdf:Seq>
   </crs:ToneCurvePV2012Red>
   <crs:ToneCurvePV2012Green>
    <rdf:Seq>
     <rdf:li>0, 0</rdf:li>
     <rdf:li>255, 255</rdf:li>
    </rdf:Seq>
   </crs:ToneCurvePV2012Green>
   <crs:ToneCurvePV2012Blue>
    <rdf:Seq>
     <rdf:li>0, 0</rdf:li>
     <rdf:li>255, 255</rdf:li>
    </rdf:Seq>
   </crs:ToneCurvePV2012Blue>
  </rdf:Description>
 </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>`;
}

export function downloadXmp(xmpContent: string, filename = 'preset.xmp'): void {
  const blob = new Blob([xmpContent], { type: 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
