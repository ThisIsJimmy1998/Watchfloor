// Use the existing ocean draw. WFS1 extends both coordinates and the static
// bottom colour beyond the clipped Fiery Cross survey, retaining the same
// material, time-dependent waves, water level and geographic texture frame.
if(Zone==0 && Side==369 && Cell==10)
{
    const auto ExpandShelf=[&]()->bool
    {
        struct FHeader { uint8 Magic[4]; int32 Size,NX,NY,X0,Y0; };
        static_assert(sizeof(FHeader)==24);
        const FString Path=FPaths::ProjectContentDir()/TEXT("Art/Localities/fiery-cross.wfs");
        TArray<uint8> File;
        if(!FFileHelper::LoadFileToArray(File,*Path) || File.Num()<=int32(sizeof(FHeader))) return false;
        FHeader Info;
        FMemory::Memcpy(&Info,File.GetData(),sizeof(Info));
        if(FMemory::Memcmp(Info.Magic,"WFS1",4) || Info.Size!=Side || Info.NX!=W || Info.NY!=H ||
           Info.X0!=Left || Info.Y0!=Top) return false;
        const int32 Bytes=8*Side+4*Side*Side;
        TArray<uint8> Raw;
        Raw.SetNumZeroed(Bytes);
        if(!FCompression::UncompressMemory(NAME_Zlib,Raw.GetData(),Bytes,
            File.GetData()+sizeof(Info),File.Num()-int32(sizeof(Info)))) return false;
        const auto* X=reinterpret_cast<const float*>(Raw.GetData());
        const auto* Y=X+Side;
        for(int32 I=0;I<Side;++I)
        {
            if(!(X[I]>-180000.f && X[I]<180000.f && Y[I]>-180000.f && Y[I]<180000.f) ||
                (I && (X[I]<=X[I-1] || Y[I]<=Y[I-1]))) return false;
        }
        constexpr int32 Border=55;
        if(X[Border]!=Left || X[Side-1-Border]!=Left+(W-1)*Cell ||
           Y[Border]!=Top || Y[Side-1-Border]!=Top+(H-1)*Cell) return false;
        Sea.SectionLocalBox.Init();
        for(int32 Id=0;Id<Sea.ProcVertexBuffer.Num();++Id)
        {
            auto& V=Sea.ProcVertexBuffer[Id];
            const double East=WatchHorizon::Extend(X[Id%Side]+Shift.X);
            const double South=WatchHorizon::Extend(Y[Id/Side]+Shift.Y);
            const double R=FMath::Max(0.,FMath::Sqrt(East*East+South*South)-52500.);
            const auto* P=Raw.GetData()+8*Side+4*Id;
            V.Position=FVector(East,South,-2.-R*R/12742000.)*100.;
            V.Color=FColor(P[0],P[1],P[2],61);
            V.UV0=FVector2D(1.,P[3]*.125);
            V.UV1=Shift;
            Sea.SectionLocalBox+=V.Position;
        }
        return true;
    };
    if(ExpandShelf())
    {
        Part->SetProcMeshSection(0,Sea);
        continue;
    }
}
