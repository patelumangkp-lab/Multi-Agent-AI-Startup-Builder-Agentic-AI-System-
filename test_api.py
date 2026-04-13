import asyncio, aiohttp, json, time

async def test():
    async with aiohttp.ClientSession() as s:
        # Step 1: Submit startup idea
        print("=== Submitting startup idea ===")
        async with s.post('http://localhost:8000/api/generate-startup', json={
            'idea': 'AI-powered health tracking collar for dogs',
            'market': 'Healthcare',
            'budget': '25000'
        }) as r:
            data = await r.json()
            print(f"Status: {r.status}")
            print(f"Response: {json.dumps(data, indent=2)}")
            startup_id = data.get('startup_id')
        
        if not startup_id:
            print("ERROR: No startup_id returned")
            return
        
        # Step 2: Wait for workflow to complete and poll report
        print(f"\n=== Waiting for workflow (startup #{startup_id}) ===")
        for i in range(30):  # Wait up to 60 seconds
            await asyncio.sleep(2)
            async with s.get(f'http://localhost:8000/api/startup-report/{startup_id}') as r:
                report = await r.json()
                status = report.get('status', 'unknown')
                if status == 'processing':
                    print(f"  [{i*2}s] Still processing...")
                    continue
                elif 'market_research' in report:
                    print(f"\n=== REPORT READY (took ~{i*2}s) ===")
                    mr = report.get('market_research', '')
                    pp = report.get('product_plan', '')
                    print(f"Score: {report.get('score')}")
                    print(f"Market Research (first 300 chars): {mr[:300]}")
                    print(f"\nProduct Plan (first 300 chars): {pp[:300]}")
                    
                    # Check if it's fallback
                    if '[AI Analysis' in mr:
                        print("\n>>> STILL SHOWING FALLBACK RESPONSE <<<")
                    else:
                        print("\n>>> REAL AI CONTENT IS SHOWING! <<<")
                    return
                else:
                    print(f"Report response: {json.dumps(report, indent=2)[:500]}")
                    if 'error' in report:
                        print("ERROR in report!")
                        return

        print("TIMEOUT: Workflow did not complete in 60 seconds")

asyncio.run(test())
