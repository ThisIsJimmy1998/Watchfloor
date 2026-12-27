"""Import Poly Haven CC0 scans for M_Land. Reuse the imported textures on a clean checkout."""
from pathlib import Path
import unreal as u

def surfaces(node, edit, pos, uv):
    from unreal import TextureCompressionSettings as C, MaterialSamplerType as S
    scans = [('Apron','damaged_concrete_floor', 4.4), ('Meadow','aerial_grass_rock', 16.), ('Road','asphalt_02', 3.)]
    channels = [('Color','diff_2k',C.TC_DEFAULT,S.SAMPLERTYPE_COLOR),
                ('Slope','nor_dx_1k',C.TC_NORMALMAP,S.SAMPLERTYPE_NORMAL),
                ('Rough','rough_1k',C.TC_MASKS,S.SAMPLERTYPE_MASKS)]
    folder = '/Game/Art/Surfaces'
    samples = {}
    for i,(name, scan, scale) in enumerate(scans):
        code = f"""
float2 m = P.xy*.01;
float2 n = m/{scale};
n += .048*sin(m.yx*.24)+.015*sin(m.xy*.71);
"""
        inputs = dict(P=pos)
        if name == 'Apron':
            # The pavement instance on the three departure fields. Keep the
            # joint grid fixed in world metres. Vary the position of the
            # repeated scan with two smooth shears of unit area. Colour,
            # roughness and slope need to move together.
            inputs['Paving'] = node('ScalarParameter',1290,-2770,parameter_name='FieldPaving',default_value=0.)
            inputs['Kind'] = uv
            code += """
if (Paving>.5 && Kind.x<.5) {
    float2 axis = float2(.8*n.x-.6*n.y,.6*n.x+.8*n.y);
    float across = .33*sin(1.14*axis.y);
    float along = .33*sin(1.07*(axis.x+across));
    n += float2(.8*across+.6*along,.8*along-.6*across);
}
"""
        coord = node('Custom', 1530+i*980, -2420, code=code+'return n;',
                     output_type=u.CustomMaterialOutputType.CMOT_FLOAT2)
        pins = []
        for key in inputs:
            pin = u.CustomInput()
            pin.set_editor_property('input_name',key)
            pins.append(pin)
        coord.set_editor_property('inputs',pins)
        for key,value in inputs.items():
            assert edit.connect_material_expressions(value,'',coord,key)
        for k,(suffix, channel, compression, sampler) in enumerate(channels):
            key = name+suffix
            path = folder+'/T_'+key
            db = u.EditorAssetLibrary
            if not db.does_asset_exist(path):
                source = Path(u.Paths.project_saved_dir()).resolve()/'SurfaceSources'/f'{scan}_{channel}.jpg'
                if not source.exists():
                    source = Path(__file__).resolve().parents[2]/'Saved'/'SurfaceSources'/source.name
                assert source.exists(), str(source)
                task = u.AssetImportTask()
                for prop,value in dict(filename=str(source),destination_path=folder,
                                      automated=True,save=False,replace_existing=False).items():
                    task.set_editor_property(prop,value)
                u.AssetToolsHelpers.get_asset_tools().import_asset_tasks([task])
                paths = task.get_editor_property('imported_object_paths')
                assert paths and db.rename_asset(paths[0],path), path
                tex = db.load_asset(path)
                tex.set_editor_property('compression_settings',compression)
                tex.set_editor_property('srgb',k==0)
                assert db.save_loaded_asset(tex,only_if_is_dirty=False)
            tex = db.load_asset(path)
            expr = node('TextureSample',1420+i*980+k*310,-1830,texture=tex,sampler_type=sampler)
            assert edit.connect_material_expressions(coord,'',expr,'UVs')
            samples[key] = expr
    return samples
