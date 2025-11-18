export default function Loading({ message = 'Loading...' }) {
    return (
        <div className="text-center py-12">
            <div className="text-4xl mb-4">⏳</div>
            <p className="text-lg font-semibold">{message}</p>
        </div>
    );
}
