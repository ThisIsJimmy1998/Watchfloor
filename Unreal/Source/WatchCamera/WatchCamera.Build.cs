using UnrealBuildTool;

public class WatchCamera : ModuleRules
{
    public WatchCamera(ReadOnlyTargetRules target) : base(target)
    {
        PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;
        PublicDependencyModuleNames.AddRange(new [] {
            "Core", "CoreUObject", "Engine", "InputCore", "ProceduralMeshComponent",
            "ImageWrapper", "RenderCore", "RHI", "Json"
        });
    }
}
