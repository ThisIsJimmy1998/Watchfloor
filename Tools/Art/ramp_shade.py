"""The original aircraft-shade.js diffuse pavement term, in airfield metres."""
def aircraft(node,inputs):
    inputs['RampCount']=node('ScalarParameter',-3850,-3670,parameter_name='RampCount',default_value=0.)
    layers=[]
    for i in range(8):
        for col,key in enumerate(('RampAt','RampUV')):
            name=key+str(i)
            inputs[name]=node('VectorParameter',-3590+i*253,-3670+col*290,parameter_name=name)
        # Fixed uniform names keep sample selection simple on Metal.
        layers.append(f"""
    if(RampCount>{i}.5) {{
        float2 offset=rampPoint-RampAt{i}.xy;
        float squared=dot(offset,offset);
        if(squared<2500.) {{
            float3 basis=RampUV{i}.xyz;
            float2 uv=float2(dot(offset,basis.xy),dot(offset,float2(-basis.y,basis.x))*basis.z);
            if(RampAt{i}.z<0.) {{
                if(squared<=64.) {{
                    float2 chassis=uv*float2(1.91,1.74);
                    chassis*=chassis;
                    float2 tyres=abs(uv)-float2(.315,.439);
                    float loss=.49*exp(-dot(chassis,chassis))+.27*exp(-86.*dot(tyres,tyres));
                    rampDepth=max(rampDepth,loss*(-RampAt{i}.z));
                }}
            }} else {{
                float2 fuselage=uv*float2(1.84,6.8);
                float2 wing=(uv+float2(abs(uv.y)*.35,0.))*float2(6.7,2.15);
                float depth=.54*exp(-dot(fuselage,fuselage))+.26*exp(-dot(wing,wing));
                rampDepth=max(rampDepth,depth*RampAt{i}.z*(1.-smoothstep(1225.,2500.,squared)));
            }}
        }}
    }}
""")
    return """
if(RampCount>.5 && (Kind.x<.5 || (Kind.x>2.5 && Kind.x<4.5))) {
    float2 rampPoint=.01*PointWS.xy;
    float rampDepth=0.;
""" + ''.join(layers) + """
    dry*=1.-rampDepth;
}
"""
