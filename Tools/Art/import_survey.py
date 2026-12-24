"""Import prepared physical terrain rasters as mipmapped, colour-correct Unreal textures."""
import unreal as u
from pathlib import Path

source=Path(__file__).resolve().parents[2]/'Saved/Survey'
root='/Game/Art/Survey'
db=u.EditorAssetLibrary
for file in sorted(source.glob('T_*.*')):
    if file.suffix not in ('.png','.jpg'):
        continue
    path=root+'/'+file.stem
    target=source.parents[1]/'Content/Art/Survey'/(file.stem+'.uasset')
    if target.exists() and target.stat().st_mtime>max(file.stat().st_mtime,Path(__file__).stat().st_mtime):
        continue
    task=u.AssetImportTask()
    for key,val in dict(filename=str(file),destination_path=root,
                       automated=True,save=False,replace_existing=True, replace_existing_settings=True).items():
        task.set_editor_property(key,val)
    u.AssetToolsHelpers.get_asset_tools().import_asset_tasks([task])
    assert task.get_editor_property('imported_object_paths'),file
    tex=db.load_asset(path)
    for key,val in dict(srgb=True, never_stream=True,
                        address_x=u.TextureAddress.TA_CLAMP,address_y=u.TextureAddress.TA_CLAMP,
                        compression_settings=u.TextureCompressionSettings.TC_BC7,
                        mip_gen_settings=u.TextureMipGenSettings.TMGS_SHARPEN1,
                        max_texture_size=8192).items():
        tex.set_editor_property(key,val)
    assert db.save_loaded_asset(tex,only_if_is_dirty=False)
    u.log('Watchfloor saved survey '+file.stem)
