using UnrealBuildTool;

public class HorizonEditorTarget : TargetRules
{
    public HorizonEditorTarget(TargetInfo target) : base(target)
    {
        Type = TargetType.Editor;
        DefaultBuildSettings = BuildSettingsVersion.V8;
        IncludeOrderVersion = EngineIncludeOrderVersion.Unreal5_9;
        ExtraModuleNames.Add("Horizon");
    }
}
