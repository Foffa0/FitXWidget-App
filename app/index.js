import { useEffect, useRef, useState, useCallback } from 'react';
import { View, RefreshControl, Text, ActivityIndicator, ScrollView } from 'react-native';
import { Stack, useRouter, useFocusEffect, Redirect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CapacityGraphs, ChangeStudio, SettingsButton } from "../components";
import { COLORS, FONT, icons, images, SIZES } from '../constants';
import { getCurrentPercentage, isValidCapacityData } from '../utils/capacity';
import { api, isUnauthorized } from '../utils/api';

import { registerWidgetTaskHandler } from 'react-native-android-widget';
import { widgetTaskHandler } from '../widgets/widget-task-handler';

import { StudioInfoWidget } from '../widgets/studioInfoWidget';
import * as BackgroundTask from 'expo-background-task';
import * as TaskManager from 'expo-task-manager';
import { requestWidgetUpdate } from 'react-native-android-widget';
import { StatusBar } from 'expo-status-bar';

let widgetTaskRegistered = false;

const BACKGROUND_FETCH_TASK = 'fitx-background-fetch';

// Define the task by providing a name and the function that should be executed
TaskManager.defineTask(BACKGROUND_FETCH_TASK, async () => {
    const name = await AsyncStorage.getItem('fitx-name');
    const magiclineId = await AsyncStorage.getItem('fitx-magicline-id');
    let data = [];
    try {
      await axios.get(`https://mein.fitx.de/nox/public/v1/studios/${magiclineId}/utilization`, { responseType: 'json', timeout: 10000, headers: {"x-tenant": "fitx"} })
        .then(res => {
          data = res.data;
        });
    } catch (error) { 
                return BackgroundTask.BackgroundTaskResult.Failed;
    }

    const percentage = getCurrentPercentage(data);
      requestWidgetUpdate({
        widgetName: 'studioWidget',
        renderWidget: () => <StudioInfoWidget title={name} capacity={String(percentage) + '%'} />,
        widgetNotFound: () => {
          // Called if no widget is present on the home screen
        }
      });

  // Be sure to return the successful result type!
    return BackgroundTask.BackgroundTaskResult.Success;
});

async function registerBackgroundFetchAsync() {
        return BackgroundTask.registerTaskAsync(BACKGROUND_FETCH_TASK, {
            minimumInterval: 15,
    });
}


const Home = () => {
    const router = useRouter();
    const [studioName, setStudioName] = useState('');
    const [studioMagiclineId, setStudioMagiclineId] = useState(null);
    // Used to determine wether the user has already selected a studio (and redirect to the search page if not)
    const [redirectSearch, setRedirectSearch] = useState(false);

    useEffect(() => {
        async function getStudiofromStorage() {
            const data = await AsyncStorage.getItem('fitx-name');
            setStudioName(data);
            const data2 = await AsyncStorage.getItem('fitx-magicline-id');
            if(data2 === null) {
                setRedirectSearch(true);
            }
            setStudioMagiclineId(data2);   
        }

        getStudiofromStorage();
    }, []);

    // Background fetch
    const [isRegistered, setIsRegistered] = useState(false);
    const [status, setStatus] = useState(null);

    useEffect(() => {
        checkStatusAsync();
        toggleFetchTask();
    }, []);

    const checkStatusAsync = async () => {
        const status = await BackgroundTask.getStatusAsync();
        const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_FETCH_TASK);
        setStatus(status);
        setIsRegistered(isRegistered);
    };

    const toggleFetchTask = async () => {
        if (!isRegistered) {
            await registerBackgroundFetchAsync();
        }

        checkStatusAsync();
    };



    const [data, setData] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    // Pull to refresh indicator
    const [refreshing, setRefreshing] = useState(false);
    // Set if the last request failed because of a missing or wrong API key
    const unauthorized = useRef(false);

    // call the api for capacity values
    const fetchData = async () => {
        setError(null);
        setIsLoading(true);
        unauthorized.current = false;
        const params = {magiclineId: Number(studioMagiclineId)};
    
        try {
            await api.get('/capacity', {params: params})
            .then(res => {
                if (!isValidCapacityData(res.data)) {
                    throw new Error('Ungültige Auslastungsdaten vom Server erhalten.');
                }
                setData(res.data); 
                setIsLoading(false);
                setRefreshing(false);
            });
        } catch (error) {
            unauthorized.current = isUnauthorized(error);
            setError(error);
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    }
    
    useEffect(() => {
        if(studioMagiclineId != null) {
            fetchData();
        }
    }, [studioMagiclineId, refreshing]);
    
    useEffect(() => {
        if (!widgetTaskRegistered) {
            registerWidgetTaskHandler(widgetTaskHandler);
            widgetTaskRegistered = true;
        }
    }, []);

    // Try again when returning from the settings, where the API key may have been changed
    useFocusEffect(useCallback(() => {
        if (unauthorized.current) {
            setRefreshing(true);
        }
    }, []));

    // Pull to refresh
    const onRefresh = useCallback( async () => {
        setRefreshing(true);
        //await fetchData();
        //setRefreshing(false);
    }, []);

    if (redirectSearch) return <Redirect href={'/search'} />;

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.dark }}>
            <Stack.Screen
                options={{
                    headerStyle: { backgroundColor: COLORS.dark },
                    headerTitle: studioName,
                    headerTitleStyle: { fontFamily: FONT.bold, fontSize: SIZES.large, color: COLORS.white },
                    headerRight: () => <SettingsButton />,
                }}
            />
            <StatusBar style="light" />
            <ScrollView
            refreshControl={
                <RefreshControl progressBackgroundColor={COLORS.lightDark} refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primaryLight, COLORS.primary]} tintColor={COLORS.primary} />
            }>
                <Text style={{ fontFamily: FONT.bold, fontSize: SIZES.medium, color: COLORS.white, paddingLeft: SIZES.large, paddingTop: SIZES.medium }}>Auslastung</Text>
                { error ? (
                    <Text style={{color: 'red'}}>{isUnauthorized(error) ? 'Der API-Schlüssel fehlt oder ist falsch. Bitte prüfe ihn in den Einstellungen.' : error.message}</Text>
                ) : isLoading || refreshing || (data.length === undefined) ?  (
                    <ActivityIndicator size="large" color={COLORS.grayedOut} />
                ) : (
                    <CapacityGraphs data={data} />
                )
                }
                
                <ChangeStudio />
            </ScrollView>

        </SafeAreaView>
    );
}

export default Home;