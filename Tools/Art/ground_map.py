"""World-aligned offline colour and water-depth data for the terrain materials."""
import unreal as u

def inputs(node,edit,pos):
    frame=node('VectorParameter', -1600,-2100, parameter_name='SurveyFrame',
               default_value=u.LinearColor(0.,0.,1.,1.))
    weight=node('ScalarParameter',-1320,-2100,parameter_name='SurveyWeight',default_value=0.)
    # Material vector parameter RGB and A are separate expression outputs.
    pins=[]
    for name in ('PointWS','Frame','Height'):
        pin=u.CustomInput()
        pin.set_editor_property('input_name',name)
        pins.append(pin)
    coords=node('Custom',-1650,-1680,inputs=pins,code="""
float2 uvLocal = (PointWS.xy*.01-Frame.xy)/max(float2(Frame.z,Height),1.);
float2 rim=min(uvLocal,1.-uvLocal);
return float3(uvLocal,smoothstep(.001,.043,min(rim.x,rim.y)));
""",output_type=u.CustomMaterialOutputType.CMOT_FLOAT3)
    assert edit.connect_material_expressions(pos,'',coords,'PointWS')
    assert edit.connect_material_expressions(frame,'',coords,'Frame')
    assert edit.connect_material_expressions(frame,'A',coords,'Height')
    plan=node('ComponentMask',-1650,-1360,r=True,g=True,b=False,a=False)
    assert edit.connect_material_expressions(coords,'',plan,'')
    sample=node('TextureSampleParameter2D',-1610,-1110,parameter_name='SurveyImage',
                texture=u.EditorAssetLibrary.load_asset('/Game/Art/Surfaces/T_ApronColor'),
                sampler_type=u.MaterialSamplerType.SAMPLERTYPE_COLOR)
    assert edit.connect_material_expressions(plan,'',sample,'UVs')
    return dict(Survey=sample,MapCoord=coords,Amount=weight,Sounding=(sample,'A'))
