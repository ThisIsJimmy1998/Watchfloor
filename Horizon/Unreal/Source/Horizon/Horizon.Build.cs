using UnrealBuildTool;

public class Horizon : ModuleRules
{
    public Horizon(ReadOnlyTargetRules target) : base(target)
    {
        PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;
        PublicDependencyModuleNames.AddRange(new [] {
            "Core", "CoreUObject", "Engine", "InputCore", "ProceduralMeshComponent",
            "ImageWrapper", "RenderCore", "RHI", "Slate", "SlateCore"
        });
    }
}
