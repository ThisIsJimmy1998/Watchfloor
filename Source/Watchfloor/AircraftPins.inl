// Each view has a separate texture per aircraft, so the same collector on
// a rotating map and a static list can never overwrite one another.
void ACoralHUD::AircraftPin(float X,float Y,float Size,double Degrees,int AircraftIndex,int Surface)
{
    const bool Known=AircraftIndex>=0 && AircraftIndex<int(Game.assets.size());
    const FString Type=Known?Utf(Game.assets[AircraftIndex].uid).Replace(TEXT("-"),TEXT("")).ToUpper():TEXT("MQ9");
    const int Model=Type.StartsWith(TEXT("MQ4"))?1:Type.StartsWith(TEXT("RQ4"))?2:
                    Type.StartsWith(TEXT("RQ170"))?3:Type.StartsWith(TEXT("RQ180"))?4:0;
    const int Cell=Surface*8+FMath::Clamp(AircraftIndex,0,7);
    if(!ensure(Cell>=0 && Cell<32)) return;
    if(AircraftTextures.Num()!=32) AircraftTextures.SetNum(32);
    const int D=FMath::Clamp(FMath::RoundToInt(Size*S)+4,12,512);
    const int Turn=FMath::RoundToInt32(FRotator::NormalizeAxis(Degrees)*4.);
    const uint64 Key=(uint64(Model+1)<<52)|(uint64(D)<<32)|(uint64(FMath::RoundToInt(S*256))<<16)|uint16(Turn);
    auto& Texture=AircraftTextures[Cell];
    if(!Texture || AircraftTextureKeys[Cell]!=Key)
    {
        auto Pixels=MakeShared<TArray<uint8>,ESPMode::ThreadSafe>();
        Pixels->SetNumUninitialized(D*D*4);
        if(!WatchPins::PaintAircraft(Model,D,Turn*.25,S,Pixels->GetData())) return;
        if(!Texture || Texture->GetSizeX()!=D)
        {
            Texture=UTexture2D::CreateTransient(D,D,PF_R8G8B8A8,NAME_None,
                TConstArrayView64<uint8>(Pixels->GetData(),D*D*4));
            if(!Texture) return;
            Texture->SRGB=true;
            Texture->AddressX=TA_Clamp; Texture->AddressY=TA_Clamp;
            Texture->UpdateResource();
        }
        else
        {
            auto Region=MakeShared<FUpdateTextureRegion2D,ESPMode::ThreadSafe>(0,0,0,0,D,D);
            Texture->UpdateTextureRegions(0,1,&Region.Get(),D*4,4,Pixels->GetData(),
                [Pixels,Region](uint8*,const FUpdateTextureRegion2D*){});
        }
        AircraftTextureKeys[Cell]=Key;
    }
    // Preserve smooth subpixel travel. At rest the texels line up exactly.
    const bool Static=Surface!=0 || Degrees==-35.;
    const float Left=X*S-D*.5f,Top=Y*S-D*.5f;
    DrawTexture(Texture,Static?FMath::RoundToFloat(Left):Left,Static?FMath::RoundToFloat(Top):Top,
                D,D,0,0,1,1,FLinearColor::White,BLEND_Translucent);
}
