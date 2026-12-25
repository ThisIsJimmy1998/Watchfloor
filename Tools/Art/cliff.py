"""Metre-scale weathering for the exposed walls of the Andersen plateau."""


def limestone(node, edit, noise):
    import unreal as u
    # FCliffDetail supplies continuous normals across the 2 m lidar patches.
    # Use their interpolated slope, independent of the meadow normal map.
    normal = node('VertexNormalWS', 920, -1800)
    face = node('VertexInterpolator', 920, -1500)
    assert edit.connect_material_expressions(normal, '', face, 'VS')
    # Share the existing SurveyFrame parameter. Its grid origin identifies
    # Andersen (SurveyMaps.inl) independently of survey colour strength.
    grid = node('VectorParameter', 1110, -1500, parameter_name='SurveyFrame',
                default_value=u.LinearColor(0., 0., 1., 1.))
    code = """
if (abs(GridWS.x+752.)<.5 && abs(GridWS.y+1512.)<.5 && Amount>0.) {
    float3 rockPos = PointWS.xyz*.01;
    float up = abs(normalize(FaceWS).z);
    // Local sea level is -168.5 m. Leave the strand, shelf and runway untouched.
    float aboveSea = rockPos.z+168.5;
    float wall = (1.-smoothstep(.42,.94,up))*smoothstep(6.,19.,aboveSea)
               * (1.-smoothstep(140.,162.,aboveSea))*smoothstep(2100.,2350.,rockPos.x);
    wall *= (1.-smoothstep(5750.,6020.,rockPos.x))*(1.-smoothstep(2070.,2330.,abs(rockPos.y)));
    // Two oblique horizontal axes and true height prevent stretched imagery
    // on the scarp. Offset the beds at long wavelengths and fracture them
    // with a separate, steeply dipping joint system.
    float along = dot(rockPos.xy,float2(.427,.904));
    float across = dot(rockPos.xy,float2(.904,-.427));
""" + noise('karst', 'float2(along*.047,across*.038+rockPos.z*.072)') + """
    float bedZ = rockPos.z+.043*across+.017*along+3.2*karst;
""" + noise('beds', 'float2(along*.092,bedZ*.39)') + noise(
        'joints', 'float2(along*.228+bedZ*.046,across*.085-bedZ*.087)') + noise(
        'chips', 'float2(across*.33+along*.51,bedZ*.82-along*.19)') + noise(
        'pits', 'float2(along*1.43-bedZ*.61,across*.84+bedZ*1.57)') + """
    float cracks = smoothstep(.16,.40,-joints-.49*chips-.18*pits);
    float grooves = smoothstep(.14,.41,-beds-.38*chips);
    float variation = 1.+.48*beds+.36*chips+.51*pits+.24*karst;
    float3 stone = lerp(float3(.128,.118,.096),float3(.295,.273,.224),
                        saturate(.49+karst+.55*beds));
    float growth = smoothstep(.18,.85,up+.78*karst-.46*joints+.17*leafy);
    float3 mantle = lerp(float3(.048,.079,.031),min(pigment,float3(.09,.14,.07)),.34);
    float3 patina = lerp(stone,mantle,growth)*variation*(1.-.57*cracks)*(1.-.37*grooves);
    dry = lerp(dry,patina,.83*wall);
}
"""
    return code, dict(FaceWS=face, GridWS=grid)
