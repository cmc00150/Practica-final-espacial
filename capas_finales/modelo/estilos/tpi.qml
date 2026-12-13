<!DOCTYPE qgis PUBLIC 'http://mrcc.com/qgis.dtd' 'SYSTEM'>
<qgis version="4.4.0-Auckland" styleCategories="Symbology|Rendering">
  <pipe>
    <provider><resampling enabled="false" maxOversampling="2" zoomedInResamplingMethod="nearestNeighbour" zoomedOutResamplingMethod="nearestNeighbour"/></provider>
    <rasterrenderer alphaBand="-1" gradient="BlackToWhite" grayBand="1" nodataColor="" opacity="1" type="singlebandgray">
      <rasterTransparency/>
      <minMaxOrigin><limits>None</limits><extent>WholeRaster</extent><statAccuracy>Estimated</statAccuracy><cumulativeCutLower>0.02</cumulativeCutLower><cumulativeCutUpper>0.98</cumulativeCutUpper><stdDevFactor>2</stdDevFactor></minMaxOrigin>
      <contrastEnhancement><minValue>-32.685593</minValue><maxValue>18.857998</maxValue><algorithm>StretchToMinimumMaximum</algorithm></contrastEnhancement>
      <rampLegendSettings direction="0" maximumLabel="" minimumLabel="" orientation="2" prefix="" suffix="" useContinuousLegend="1"><numericFormat id="basic"><Option type="Map"><Option name="decimal_separator" type="invalid"/><Option name="decimals" type="int" value="6"/><Option name="rounding_type" type="int" value="0"/><Option name="show_plus" type="bool" value="false"/><Option name="show_thousand_separator" type="bool" value="true"/><Option name="show_trailing_zeros" type="bool" value="false"/><Option name="thousand_separator" type="invalid"/></Option></numericFormat></rampLegendSettings>
    </rasterrenderer>
    <brightnesscontrast brightness="0" contrast="0" gamma="1"/>
    <huesaturation colorizeBlue="128" colorizeGreen="128" colorizeOn="0" colorizeRed="255" colorizeStrength="100" grayscaleMode="0" invertColors="0" saturation="0"/>
    <rasterresampler maxOversampling="2"/>
    <resamplingStage>resamplingFilter</resamplingStage>
  </pipe>
  <blendMode>0</blendMode>
</qgis>
