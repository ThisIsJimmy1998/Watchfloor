using UnrealBuildTool;
public class Watchfloor : ModuleRules
{
    public Watchfloor(ReadOnlyTargetRules target) : base(target)
    {
        PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;
        bUseUnity = false;
        PublicDependencyModuleNames.AddRange(new[] {
            "Core", "CoreUObject", "Engine", "InputCore", "ProceduralMeshComponent",
            "ImageCore", "ImageWrapper", "RenderCore", "RHI", "Slate", "SlateCore"
        });
    }
}
