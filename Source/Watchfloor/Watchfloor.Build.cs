using UnrealBuildTool;
public class Watchfloor : ModuleRules
{
    public Watchfloor(ReadOnlyTargetRules target) : base(target)
    {
        PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;
        bUseUnity = false;
        PrivateDependencyModuleNames.Add("dr_libs");
        PublicFrameworks.AddRange(new[] { "JavaScriptCore", "CoreFoundation", "CoreText", "CoreGraphics" });
        PublicDependencyModuleNames.AddRange(new[] {
            "Core", "CoreUObject", "Engine", "InputCore", "ProceduralMeshComponent",
            "ImageCore", "ImageWrapper", "RenderCore", "RHI", "Slate", "SlateCore",
            "Json", "MeshDescription", "StaticMeshDescription"
        });
    }
}
