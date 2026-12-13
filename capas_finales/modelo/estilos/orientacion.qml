<!DOCTYPE qgis PUBLIC 'http://mrcc.com/qgis.dtd' 'SYSTEM'>
<qgis version="4.4.0-Auckland" styleCategories="Symbology|Rendering">
  <pipe>
    <provider><resampling enabled="false" maxOversampling="2" zoomedInResamplingMethod="nearestNeighbour" zoomedOutResamplingMethod="nearestNeighbour"/></provider>
    <rasterrenderer alphaBand="-1" band="1" classificationMax="359.998779" classificationMin="0" nodataColor="" opacity="1" type="singlebandpseudocolor">
      <rasterTransparency/>
      <minMaxOrigin><limits>None</limits><extent>WholeRaster</extent><statAccuracy>Estimated</statAccuracy><cumulativeCutLower>0.02</cumulativeCutLower><cumulativeCutUpper>0.98</cumulativeCutUpper><stdDevFactor>2</stdDevFactor></minMaxOrigin>
      <rastershader>
        <colorrampshader classificationMode="1" clip="0" colorRampType="INTERPOLATED" labelPrecision="4" maximumValue="359.998779" minimumValue="0">
          <colorramp name="[source]" type="gradient">
            <Option type="Map">
              <Option name="color1" type="QString" value="225,63,46,255,rgb:0.8823529411764706,0.24705882352941178,0.1803921568627451,1"/>
              <Option name="color2" type="QString" value="192,60,44,255,rgb:0.7529411764705882,0.23529411764705882,0.17254901960784313,1"/>
              <Option name="discrete" type="QString" value="0"/>
              <Option name="rampType" type="QString" value="gradient"/>
              <Option name="stops" type="QString" value="0.1000;234,101,63,255,rgb:0.9176470588235294,0.396078431372549,0.24705882352941178,1;0.1670;244,138,81,255,rgb:0.9568627450980393,0.5411764705882353,0.3176470588235294,1;0.2330;251,173,98,255,rgb:0.984313725490196,0.6784313725490196,0.3843137254901961,1;0.3000;198,163,120,255,rgb:0.7764705882352941,0.6392156862745098,0.47058823529411764,1;0.3670;146,152,143,255,rgb:0.5725490196078431,0.596078431372549,0.5607843137254902,1;0.4330;93,141,165,255,rgb:0.36470588235294116,0.5529411764705883,0.6470588235294118,1;0.5000;44,132,185,255,rgb:0.17254901960784313,0.5176470588235295,0.7254901960784313,1;0.5670;63,142,163,255,rgb:0.24705882352941178,0.5568627450980392,0.6392156862745098,1;0.6330;81,153,140,255,rgb:0.3176470588235294,0.6,0.5490196078431373,1;0.7000;100,164,118,255,rgb:0.39215686274509803,0.6431372549019608,0.4627450980392157,1;0.7670;119,172,96,255,rgb:0.4666666666666667,0.6745098039215687,0.3764705882352941,1;0.8330;144,134,79,255,rgb:0.5647058823529412,0.5254901960784314,0.30980392156862746,1;0.9000;168,97,61,255,rgb:0.6588235294117647,0.3803921568627451,0.23921568627450981,1"/>
            </Option>
          </colorramp>
          <item alpha="255" color="#e13f2e" label="0" value="0.0"/>
          <item alpha="255" color="#ea653f" label="36" value="35.9998779"/>
          <item alpha="255" color="#f48a51" label="60.12" value="60.119796093000005"/>
          <item alpha="255" color="#fbad62" label="83.88" value="83.87971550700001"/>
          <item alpha="255" color="#c6a378" label="108" value="107.9996337"/>
          <item alpha="255" color="#92988f" label="132.1" value="132.119551893"/>
          <item alpha="255" color="#5d8da5" label="155.9" value="155.87947130700002"/>
          <item alpha="255" color="#2c84b9" label="180" value="179.9993895"/>
          <item alpha="255" color="#3f8ea3" label="204.1" value="204.119307693"/>
          <item alpha="255" color="#51998c" label="227.9" value="227.87922710700002"/>
          <item alpha="255" color="#64a476" label="252" value="251.99914529999998"/>
          <item alpha="255" color="#77ac60" label="276.1" value="276.119063493"/>
          <item alpha="255" color="#90864f" label="299.9" value="299.878982907"/>
          <item alpha="255" color="#a8613d" label="324" value="323.9989011"/>
          <item alpha="255" color="#c03c2c" label="360" value="359.998779"/>
          <rampLegendSettings direction="0" maximumLabel="" minimumLabel="" orientation="2" prefix="" suffix="" useContinuousLegend="1"><numericFormat id="basic"><Option type="Map"><Option name="decimal_separator" type="invalid"/><Option name="decimals" type="int" value="6"/><Option name="rounding_type" type="int" value="0"/><Option name="show_plus" type="bool" value="false"/><Option name="show_thousand_separator" type="bool" value="true"/><Option name="show_trailing_zeros" type="bool" value="false"/><Option name="thousand_separator" type="invalid"/></Option></numericFormat></rampLegendSettings>
        </colorrampshader>
      </rastershader>
    </rasterrenderer>
    <brightnesscontrast brightness="0" contrast="0" gamma="1"/>
    <huesaturation colorizeBlue="128" colorizeGreen="128" colorizeOn="0" colorizeRed="255" colorizeStrength="100" grayscaleMode="0" invertColors="0" saturation="0"/>
    <rasterresampler maxOversampling="2"/>
    <resamplingStage>resamplingFilter</resamplingStage>
  </pipe>
  <blendMode>0</blendMode>
</qgis>
