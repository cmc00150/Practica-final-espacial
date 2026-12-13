<!DOCTYPE qgis PUBLIC 'http://mrcc.com/qgis.dtd' 'SYSTEM'>
<qgis version="4.4.0-Auckland" styleCategories="Symbology|Rendering">
  <pipe>
    <provider><resampling enabled="false" maxOversampling="2" zoomedInResamplingMethod="nearestNeighbour" zoomedOutResamplingMethod="nearestNeighbour"/></provider>
    <rasterrenderer alphaBand="-1" band="1" classificationMax="1" classificationMin="-1" nodataColor="" opacity="1" type="singlebandpseudocolor">
      <rasterTransparency/>
      <minMaxOrigin><limits>None</limits><extent>WholeRaster</extent><statAccuracy>Estimated</statAccuracy><cumulativeCutLower>0.02</cumulativeCutLower><cumulativeCutUpper>0.98</cumulativeCutUpper><stdDevFactor>2</stdDevFactor></minMaxOrigin>
      <rastershader>
        <colorrampshader classificationMode="1" clip="0" colorRampType="INTERPOLATED" labelPrecision="4" maximumValue="1" minimumValue="-1">
          <colorramp name="[source]" type="gradient">
            <Option type="Map">
              <Option name="color1" type="QString" value="215,25,28,255,rgb:0.8431372549019608,0.09803921568627451,0.10980392156862745,1"/>
              <Option name="color2" type="QString" value="44,123,182,255,rgb:0.17254901960784313,0.4823529411764706,0.7137254901960784,1"/>
              <Option name="discrete" type="QString" value="0"/>
              <Option name="rampType" type="QString" value="gradient"/>
              <Option name="stops" type="QString" value=""/>
            </Option>
          </colorramp>
          <item alpha="255" color="#d7191c" label="-1" value="-1.0"/>
          <item alpha="255" color="#2c7bb6" label="1" value="1.0"/>
          <rampLegendSettings direction="0" maximumLabel="" minimumLabel="" orientation="2" prefix="" suffix="" useContinuousLegend="1"><numericFormat id="basic"><Option type="Map"><Option name="decimal_separator" type="invalid"/><Option name="decimals" type="int" value="0"/><Option name="rounding_type" type="int" value="0"/><Option name="show_plus" type="bool" value="false"/><Option name="show_thousand_separator" type="bool" value="true"/><Option name="show_trailing_zeros" type="bool" value="false"/><Option name="thousand_separator" type="invalid"/></Option></numericFormat></rampLegendSettings>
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
