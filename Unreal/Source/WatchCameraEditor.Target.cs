using UnrealBuildTool;

public class WatchCameraEditorTarget : TargetRules
{
    public WatchCameraEditorTarget(TargetInfo target) : base(target)
    {
        Type = TargetType.Editor;
        DefaultBuildSettings = BuildSettingsVersion.V8;
        IncludeOrderVersion = EngineIncludeOrderVersion.Unreal5_9;
        ExtraModuleNames.Add("WatchCamera");
    }
}
