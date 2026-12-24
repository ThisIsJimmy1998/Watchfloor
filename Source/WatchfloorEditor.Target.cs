using UnrealBuildTool;
public class WatchfloorEditorTarget : TargetRules
{
    public WatchfloorEditorTarget(TargetInfo target) : base(target)
    {
        Type = TargetType.Editor;
        DefaultBuildSettings = BuildSettingsVersion.V8;
        IncludeOrderVersion = EngineIncludeOrderVersion.Unreal5_9;
        ExtraModuleNames.Add("Watchfloor");
    }
}
